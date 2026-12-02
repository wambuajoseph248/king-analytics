import { useEffect, useState } from "react";
import "./Admin.css";

const API_URL = "https://king-analytics-api.onrender.com";

// Accepts 07.., 01.., 254.. and +<country code> numbers
const whatsappNumber = (phone) => {
  const raw = String(phone || "").trim();
  const digits = raw.replace(/\D/g, "");

  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  if (raw.startsWith("+") && /^\d{10,15}$/.test(digits)) return digits;
  return null;
};

const clientDetails = (booking) => ({
  name: booking.client?.name || booking.name || "",
  email: booking.client?.email || booking.email || "",
  phone: booking.client?.phone || booking.phone || "",
  service:
    booking.service?.name || booking.serviceName || booking.service || "",
});

// The message to start a reply with. You can edit it before sending.
const replyMessage = (booking) => {
  const { name, service } = clientDetails(booking);
  const greeting = `Hello ${name}, this is King Analytics.`;

  if (booking.status === "QUOTED" && booking.quotedAmount) {
    return `${greeting} Your quotation for ${service} (booking #${booking.id}) is KSh ${Number(
      booking.quotedAmount
    ).toLocaleString()}. You can pay by M-Pesa to 0740 372 481 or by PayPal to wambuajoseph248@gmail.com.`;
  }

  return `${greeting} We are contacting you about your ${service} request (booking #${booking.id}).`;
};

function Admin() {
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("kingAdminToken")
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // =========================
  // QUOTATION STATE
  // =========================

  const [quoteAmounts, setQuoteAmounts] = useState({});
  const [quoting, setQuoting] = useState(null);

  // =========================
  // PAYMENT STATE
  // =========================

  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [recordingPayment, setRecordingPayment] = useState(null);

  // =========================
  // PAYMENT RECORD FORM
  // =========================

  const [paymentForm, setPaymentForm] = useState({
    bookingId: "",
    amount: "",
    method: "MPESA",
    transactionId: "",
  });

  const [showPaymentForm, setShowPaymentForm] = useState(false);

  // =========================
  // LOGIN
  // =========================

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoginLoading(true);
      setLoginError("");

      const response = await fetch(
        `${API_URL}/api/admin/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || "Invalid username or password."
        );
      }

      localStorage.setItem(
        "kingAdminToken",
        data.token
      );

      setLoggedIn(true);
      setUsername("");
      setPassword("");
    } catch (err) {
      console.error("ADMIN LOGIN ERROR:", err);

      setLoginError(
        err.message || "Unable to login."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const logout = () => {
    localStorage.removeItem("kingAdminToken");
    setLoggedIn(false);
    setBookings([]);
    setPayments([]);
  };

  // =========================
  // SERVER RESPONSES
  // =========================

  // Returns the server's data, or null if the session has expired
  const readResponse = async (response, fallback) => {
    if (response.status === 401) {
      logout();
      return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || fallback);
    }

    return data;
  };

  // =========================
  // LOAD BOOKINGS
  // =========================

  const loadBookings = async () => {
    try {
      setLoading(true);
      setBookingError("");

      const token =
        localStorage.getItem("kingAdminToken");

      const response = await fetch(
        `${API_URL}/api/bookings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readResponse(
        response,
        "Unable to load bookings."
      );

      if (!data) return;

      setBookings(data.bookings || []);
    } catch (err) {
      console.error("ADMIN BOOKINGS ERROR:", err);

      setBookingError(
        err.message || "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // UPDATE BOOKING STATUS
  // =========================

  const updateBookingStatus = async (
    id,
    status
  ) => {
    try {
      const token =
        localStorage.getItem("kingAdminToken");

      const response = await fetch(
        `${API_URL}/api/bookings/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await readResponse(
        response,
        "Unable to update booking status."
      );

      if (!data) return;

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                status,
              }
            : booking
        )
      );
    } catch (err) {
      console.error(
        "BOOKING STATUS ERROR:",
        err
      );

      alert(
        err.message ||
          "Unable to update booking status."
      );
    }
  };

  // =========================
  // DELETE BOOKING
  // =========================

  const deleteBooking = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this booking?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const token =
        localStorage.getItem("kingAdminToken");

      const response = await fetch(
        `${API_URL}/api/bookings/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readResponse(
        response,
        "Unable to delete booking."
      );

      if (!data) return;

      setBookings((previous) =>
        previous.filter(
          (booking) => booking.id !== id
        )
      );
    } catch (err) {
      console.error(
        "DELETE BOOKING ERROR:",
        err
      );

      alert(
        err.message ||
          "Unable to delete booking."
      );
    }
  };

  // =========================
  // SAVE QUOTATION
  // =========================

  const saveQuote = async (id) => {
    try {
      const amount = quoteAmounts[id];

      if (!amount || Number(amount) <= 0) {
        alert(
          "Please enter a valid quotation amount."
        );
        return;
      }

      setQuoting(id);

      const token =
        localStorage.getItem("kingAdminToken");

      const response = await fetch(
        `${API_URL}/api/bookings/${id}/quote`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            quotedAmount: Number(amount),
          }),
        }
      );

      const data = await readResponse(
        response,
        "Unable to save quotation."
      );

      if (!data) return;

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                quotedAmount:
                  data.booking?.quotedAmount ??
                  Number(amount),
                status: "QUOTED",
              }
            : booking
        )
      );

      setQuoteAmounts((previous) => ({
        ...previous,
        [id]: "",
      }));

      alert("Quotation saved successfully.");
    } catch (err) {
      console.error(
        "QUOTE UPDATE ERROR:",
        err
      );

      alert(
        err.message ||
          "Unable to save quotation."
      );
    } finally {
      setQuoting(null);
    }
  };

  // =========================
  // LOAD PAYMENTS
  // =========================

  const loadPayments = async () => {
    try {
      setPaymentsLoading(true);
      setPaymentError("");

      const token =
        localStorage.getItem("kingAdminToken");

      const response = await fetch(
        `${API_URL}/api/payments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readResponse(
        response,
        "Unable to load payments."
      );

      if (!data) return;

      setPayments(data.payments || []);
    } catch (err) {
      console.error(
        "ADMIN PAYMENTS ERROR:",
        err
      );

      setPaymentError(
        err.message ||
          "Unable to load payments."
      );
    } finally {
      setPaymentsLoading(false);
    }
  };

  // =========================
  // RECORD PAYMENT
  // =========================

  const recordPayment = async (e) => {
    e.preventDefault();

    try {
      if (!paymentForm.bookingId) {
        alert("Please select a booking.");
        return;
      }

      if (
        !paymentForm.amount ||
        Number(paymentForm.amount) <= 0
      ) {
        alert(
          "Please enter a valid payment amount."
        );
        return;
      }

      setRecordingPayment("new");

      const token =
        localStorage.getItem("kingAdminToken");

      const response = await fetch(
        `${API_URL}/api/bookings/${paymentForm.bookingId}/payments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: Number(paymentForm.amount),
            method: paymentForm.method,
            transactionId:
              paymentForm.transactionId ||
              null,
          }),
        }
      );

      if (response.status === 401) {
        logout();
        return;
      }

      const data = await response.json().catch(() => null);

      if (!response.ok || !data || data.success === false) {
        throw new Error(
          data?.message ||
            `Payment was not recorded (error ${response.status}).`
        );
      }


      setPaymentForm({
        bookingId: "",
        amount: "",
        method: "MPESA",
        transactionId: "",
      });

      setShowPaymentForm(false);

      await loadPayments();

      alert("Payment recorded successfully.");
    } catch (err) {
      console.error(
        "RECORD PAYMENT ERROR:",
        err
      );

      alert(
        err.message ||
          "Unable to record payment."
      );
    } finally {
      setRecordingPayment(null);
    }
  };

  // =========================
  // UPDATE PAYMENT STATUS
  // =========================

  const updatePaymentStatus = async (
    id,
    status
  ) => {
    try {
      setRecordingPayment(id);

      const token =
        localStorage.getItem("kingAdminToken");

      const response = await fetch(
        `${API_URL}/api/payments/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await readResponse(
        response,
        "Unable to update payment."
      );

      if (!data) return;

      setPayments((previous) =>
        previous.map((payment) =>
          payment.id === id
            ? {
                ...payment,
                status,
              }
            : payment
        )
      );
    } catch (err) {
      console.error(
        "PAYMENT STATUS ERROR:",
        err
      );

      alert(
        err.message ||
          "Unable to update payment."
      );
    } finally {
      setRecordingPayment(null);
    }
  };

  // =========================
  // LOAD DATA AFTER LOGIN
  // =========================

  useEffect(() => {
    if (loggedIn) {
      loadBookings();
      loadPayments();
    }
  }, [loggedIn]);

  // =========================
  // LOGIN PAGE
  // =========================

  if (!loggedIn) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-logo">
            KA
          </div>

          <h1>King Analytics</h1>

          <p className="admin-login-subtitle">
            Admin Dashboard
          </p>

          {loginError && (
            <div className="admin-error">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="username">Username</label>

              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                placeholder="Enter admin username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="Enter admin password"
                required
              />
            </div>

            <button
              type="submit"
              className="admin-login-button"
              disabled={loginLoading}
            >
              {loginLoading
                ? "Signing in..."
                : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================
  // DASHBOARD STATISTICS
  // =========================

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const quotedBookings = bookings.filter(
    (booking) => booking.status === "QUOTED"
  ).length;

  const inProgressBookings =
    bookings.filter(
      (booking) =>
        booking.status === "IN_PROGRESS"
    ).length;

  const completedBookings =
    bookings.filter(
      (booking) =>
        booking.status === "COMPLETED"
    ).length;

  const totalPaid = payments
    .filter(
      (payment) => payment.status === "PAID"
    )
    .reduce(
      (total, payment) =>
        total + Number(payment.amount || 0),
      0
    );

  const searchText = search.trim().toLowerCase();

  const visibleBookings = bookings.filter((booking) => {
    if (
      statusFilter !== "ALL" &&
      (booking.status || "PENDING") !== statusFilter
    ) {
      return false;
    }

    const { name, email, phone, service } = clientDetails(booking);

    return [
      `#${booking.id}`,
      name,
      email,
      phone,
      service,
      booking.message || booking.description,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchText);
  });

  // =========================
  // DASHBOARD
  // =========================

  return (
    <div className="admin-page">
      {/* =========================
          HEADER
      ========================= */}

      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-brand">
            <div className="admin-brand-logo">
              KA
            </div>

            <div>
              <h1>King Analytics</h1>
              <span>Admin Dashboard</span>
            </div>
          </div>

          <div className="admin-header-actions">
            <button
              className="refresh-button"
              onClick={() => {
                loadBookings();
                loadPayments();
              }}
            >
              Refresh
            </button>

            <button
              className="logout-button"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        {/* =========================
            STATISTICS
        ========================= */}

        <section className="admin-stats">
          <div className="stat-card">
            <div>
              <span>Total Bookings</span>
              <strong>{totalBookings}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div>
              <span>Pending</span>
              <strong>{pendingBookings}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div>
              <span>Quoted</span>
              <strong>{quotedBookings}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div>
              <span>In Progress</span>
              <strong>
                {inProgressBookings}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <div>
              <span>Completed</span>
              <strong>
                {completedBookings}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <div>
              <span>Total Paid</span>
              <strong>
                KSh{" "}
                {totalPaid.toLocaleString()}
              </strong>
            </div>
          </div>
        </section>

        {/* =========================
            CLIENT BOOKINGS
        ========================= */}

        <section className="bookings-panel">
          <div className="panel-header">
            <div>
              <h2>Client Bookings</h2>

              <p>
                Manage client project requests,
                quotations and progress.
              </p>
            </div>

            <span className="booking-count">
              {visibleBookings.length === bookings.length
                ? `${bookings.length} ${bookings.length === 1 ? "booking" : "bookings"}`
                : `${visibleBookings.length} of ${bookings.length} shown`}
            </span>
          </div>

          {bookingError && (
            <div className="admin-error">
              {bookingError}
            </div>
          )}

          <div className="booking-filters">
            <input
              type="search"
              aria-label="Search bookings"
              placeholder="Search name, phone, email or service"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="QUOTED">Quoted</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {loading ? (
            <div className="admin-loading">
              Loading bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div className="empty-bookings">
              <h3>No bookings yet</h3>

              <p>
                Client project requests will
                appear here.
              </p>
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="empty-bookings">
              <p>No bookings match your search.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                }}
              >
                Show all bookings
              </button>
            </div>
          ) : (
            <div className="bookings-table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Client</th>
                    <th>Contact</th>
                    <th>Service</th>
                    <th>Description</th>
                    <th>Quote</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleBookings.map(
                    (booking) => (
                      <tr key={booking.id}>
                        <td data-label="ID">
                          <strong>
                            #{booking.id}
                          </strong>
                        </td>

                        <td data-label="Client">
                          <div className="client-name">
                            {booking.client
                              ?.name ||
                              booking.name ||
                              "Unknown"}
                          </div>
                        </td>

                        <td data-label="Contact">
                          <div>
                            {booking.client
                              ?.email ||
                              booking.email ||
                              "—"}
                          </div>

                          <div>
                            {booking.client
                              ?.phone ||
                              booking.phone ||
                              "—"}
                          </div>
                        
                          <div className="contact-links">
                            {whatsappNumber(clientDetails(booking).phone) && (
                              <a
                                href={`https://wa.me/${whatsappNumber(
                                  clientDetails(booking).phone
                                )}?text=${encodeURIComponent(
                                  replyMessage(booking)
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {booking.status === "QUOTED" &&
                                booking.quotedAmount
                                  ? "Send quote on WhatsApp"
                                  : "WhatsApp"}
                              </a>
                            )}

                            {clientDetails(booking).email && (
                              <a
                                href={`mailto:${
                                  clientDetails(booking).email
                                }?subject=${encodeURIComponent(
                                  `King Analytics booking #${booking.id}`
                                )}&body=${encodeURIComponent(
                                  replyMessage(booking)
                                )}`}
                              >
                                Email
                              </a>
                            )}
                          </div>
                        </td>

                        <td data-label="Service">
                          <span className="service-badge">
                            {booking.service
                              ?.name ||
                              booking.serviceName ||
                              booking.service ||
                              "—"}
                          </span>
                        </td>

                        <td data-label="Description">
                          <div className="description-cell">
                            {booking.message ||
                              booking.description ||
                              "—"}
                          </div>
                        </td>

                        {/* QUOTATION */}

                        <td data-label="Quote">
                          {booking.quotedAmount ? (
                            <div className="quote-display">
                              <strong>
                                KSh{" "}
                                {Number(
                                  booking.quotedAmount
                                ).toLocaleString()}
                              </strong>

                              <small>
                                Quoted
                              </small>
                            </div>
                          ) : (
                            <div className="quote-input-group">
                              <input
                                type="number"
                                min="1"
                                placeholder="Amount"
                                aria-label={`Quotation amount for booking ${booking.id}`}
                                value={
                                  quoteAmounts[
                                    booking.id
                                  ] || ""
                                }
                                onChange={(e) =>
                                  setQuoteAmounts(
                                    (
                                      previous
                                    ) => ({
                                      ...previous,
                                      [booking.id]:
                                        e.target
                                          .value,
                                    })
                                  )
                                }
                              />

                              <button
                                className="quote-button"
                                disabled={
                                  quoting ===
                                  booking.id
                                }
                                onClick={() =>
                                  saveQuote(
                                    booking.id
                                  )
                                }
                              >
                                {quoting ===
                                booking.id
                                  ? "Saving..."
                                  : "Save Quote"}
                              </button>
                            </div>
                          )}
                        </td>

                        <td data-label="Date">
                          {booking.createdAt
                            ? new Date(
                                booking.createdAt
                              ).toLocaleString()
                            : "—"}
                        </td>

                        {/* STATUS */}

                        <td data-label="Status">
                          <select
                            aria-label={`Status of booking ${booking.id}`}
                            className={`status-select ${String(
                              booking.status ||
                                ""
                            ).toLowerCase()}`}
                            value={
                              booking.status ||
                              "PENDING"
                            }
                            onChange={(e) =>
                              updateBookingStatus(
                                booking.id,
                                e.target.value
                              )
                            }
                          >
                            <option value="PENDING">
                              Pending
                            </option>

                            <option value="QUOTED">
                              Quoted
                            </option>

                            <option value="IN_PROGRESS">
                              In Progress
                            </option>

                            <option value="COMPLETED">
                              Completed
                            </option>

                            <option value="CANCELLED">
                              Cancelled
                            </option>
                          </select>
                        </td>

                        {/* DELETE */}

                        <td data-label="Action">
                          <button
                            className="delete-button"
                            onClick={() =>
                              deleteBooking(
                                booking.id
                              )
                            }
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* =========================
            PAYMENTS PANEL
        ========================= */}

        <section className="bookings-panel payments-panel">
          <div className="panel-header">
            <div>
              <h2>Payments</h2>

              <p>
                Review and verify client
                payments.
              </p>
            </div>

            <span className="booking-count">
              {payments.length} {payments.length === 1 ? "payment" : "payments"}
            </span>
          </div>

          {/* RECORD PAYMENT BUTTON */}

          <div className="payment-actions">
            <button
              className="record-payment-button"
              onClick={() =>
                setShowPaymentForm(
                  !showPaymentForm
                )
              }
            >
              {showPaymentForm
                ? "Close form"
                : "Record payment"}
            </button>
          </div>

          {/* RECORD PAYMENT FORM */}

          {showPaymentForm && (
            <div className="payment-form-card">
              <h3>Record Client Payment</h3>

              <form
                onSubmit={recordPayment}
              >
                <div className="payment-form-grid">
                  <div className="form-group">
                    <label>
                      Booking
                    </label>

                    <select
                      value={
                        paymentForm.bookingId
                      }
                      onChange={(e) =>
                        setPaymentForm(
                          (previous) => ({
                            ...previous,
                            bookingId:
                              e.target.value,
                          })
                        )
                      }
                      required
                    >
                      <option value="">
                        Select booking
                      </option>

                      {bookings.map(
                        (booking) => (
                          <option
                            key={
                              booking.id
                            }
                            value={
                              booking.id
                            }
                          >
                            #{booking.id} -{" "}
                            {booking.client
                              ?.name ||
                              booking.name ||
                              "Client"}{" "}
                            -{" "}
                            {booking.service
                              ?.name ||
                              booking.service ||
                              "Service"}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      Amount (KSh)
                    </label>

                    <input
                      type="number"
                      min="1"
                      placeholder="Enter amount"
                      value={
                        paymentForm.amount
                      }
                      onChange={(e) =>
                        setPaymentForm(
                          (previous) => ({
                            ...previous,
                            amount:
                              e.target.value,
                          })
                        )
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      Payment Method
                    </label>

                    <select
                      value={
                        paymentForm.method
                      }
                      onChange={(e) =>
                        setPaymentForm(
                          (previous) => ({
                            ...previous,
                            method:
                              e.target.value,
                          })
                        )
                      }
                    >
                      <option value="MPESA">
                        M-Pesa
                      </option>

                      <option value="PAYPAL">
                        PayPal
                      </option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      Transaction ID
                    </label>

                    <input
                      type="text"
                      placeholder="e.g. QJK123ABC"
                      value={
                        paymentForm.transactionId
                      }
                      onChange={(e) =>
                        setPaymentForm(
                          (previous) => ({
                            ...previous,
                            transactionId:
                              e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="save-payment-button"
                  disabled={
                    recordingPayment ===
                    "new"
                  }
                >
                  {recordingPayment ===
                  "new"
                    ? "Recording..."
                    : "Record Payment"}
                </button>
              </form>
            </div>
          )}

          {paymentError && (
            <div className="admin-error">
              {paymentError}
            </div>
          )}

          {paymentsLoading ? (
            <div className="admin-loading">
              Loading payments...
            </div>
          ) : payments.length === 0 ? (
            <div className="empty-bookings">
              <h3>No payments yet</h3>

              <p>
                Payments will appear here when
                they are recorded.
              </p>
            </div>
          ) : (
            <div className="bookings-table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Client</th>
                    <th>Booking</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Transaction ID</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map(
                    (payment) => (
                      <tr key={payment.id}>
                        <td data-label="ID">
                          <strong>
                            #{payment.id}
                          </strong>
                        </td>

                        <td data-label="Client">
                          <div className="client-name">
                            {payment
                              .booking
                              ?.client
                              ?.name ||
                              "Unknown Client"}
                          </div>
                        </td>

                        <td data-label="Booking">
                          <span className="service-badge">
                            #{payment.bookingId}{" "}
                            {payment
                              .booking
                              ?.service
                              ?.name || ""}
                          </span>
                        </td>

                        <td data-label="Amount">
                          <strong>
                            KSh{" "}
                            {Number(
                              payment.amount
                            ).toLocaleString()}
                          </strong>
                        </td>

                        <td data-label="Method">
                          <span className="service-badge">
                            {payment.method ===
                            "MPESA"
                              ? "M-Pesa"
                              : "PayPal"}
                          </span>
                        </td>

                        <td data-label="Transaction ID">
                          {payment.transactionId ||
                            "—"}
                        </td>

                        <td data-label="Date">
                          {payment.createdAt
                            ? new Date(
                                payment.createdAt
                              ).toLocaleString()
                            : "—"}
                        </td>

                        <td data-label="Status">
                          <select
                            aria-label={`Status of payment ${payment.id}`}
                            className={`status-select ${String(
                              payment.status ||
                                ""
                            ).toLowerCase()}`}
                            value={
                              payment.status
                            }
                            disabled={
                              recordingPayment ===
                              payment.id
                            }
                            onChange={(e) =>
                              updatePaymentStatus(
                                payment.id,
                                e.target.value
                              )
                            }
                          >
                            <option value="PENDING">
                              Pending
                            </option>

                            <option value="PAID">
                              Paid
                            </option>

                            <option value="FAILED">
                              Failed
                            </option>

                            <option value="REFUNDED">
                              Refunded
                            </option>
                          </select>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* =========================
          FOOTER
      ========================= */}

      <footer className="admin-footer">
        <p>
          © {new Date().getFullYear()} King
          Analytics. Admin Dashboard.
        </p>
      </footer>
    </div>
  );
}

export default Admin;