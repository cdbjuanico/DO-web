import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { products } from "../data/products.js";

const isDemoMode = __ORDER_SUBMISSION_MODE__ === "demo";

const hamSizes = [
  { value: "small", label: "Small", detail: "Under 1 kg" },
  { value: "medium", label: "Medium", detail: "1–2 kg" },
  { value: "large", label: "Large", detail: "Over 2 kg" },
];

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function FieldError({ children }) {
  return children ? <span className="field-error">{children}</span> : null;
}

export default function OrderPage() {
  const [searchParams] = useSearchParams();
  const requestedProduct = searchParams.get("product");
  const [form, setForm] = useState(() => ({
    customerName: "",
    phone: "",
    email: "",
    notes: "",
    productId: products.some((product) => product.id === requestedProduct)
      ? requestedProduct
      : products[0].id,
    quantity: "1",
    hamQuantities: { small: "0", medium: "0", large: "0" },
    receivingMethod: "",
    deliveryAddress: "",
    preferredDate: "",
    paymentMethod: "",
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState("");
  const selectedProduct = products.find((product) => product.id === form.productId);
  const isHam = form.productId === "christmas-ham";
  const selectedHamSizes = hamSizes
    .map(({ value }) => ({ size: value, quantity: Number(form.hamQuantities[value]) }))
    .filter(({ quantity }) => quantity > 0);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  }

  function updateHamQuantity(size, event) {
    const { value } = event.target;
    setForm((current) => ({
      ...current,
      hamQuantities: { ...current.hamQuantities, [size]: value },
    }));
    setFieldErrors((current) => ({ ...current, hamSizes: "" }));
    setSubmitError("");
  }

  async function submitOrder(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    setFieldErrors({});

    if (isDemoMode) {
      const demoReference = Math.random().toString(36).slice(2, 8).toUpperCase();
      setOrderId(`DEMO-${demoReference}`);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          quantity: isHam
            ? selectedHamSizes.reduce((total, item) => total + item.quantity, 0)
            : Number(form.quantity),
          hamSizes: isHam ? selectedHamSizes : null,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setFieldErrors(result.fields || {});
        throw new Error(result.error || "We couldn't submit your order. Please try again.");
      }

      setOrderId(result.id);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't reach the order service. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (orderId) {
    return (
      <main className="order-page page-width">
        <section className="order-confirmation" aria-live="polite">
          <span className="confirmation-mark" aria-hidden="true">✓</span>
          <p className="eyebrow">Order request received</p>
          <h1>Thank you, {form.customerName}.</h1>
          <p>
            {isDemoMode
              ? "This is a demo confirmation. No order was sent or saved."
              : "Your request has been saved. Daddy's Oven will follow up to confirm the details and payment."}
          </p>
          <p className="order-items-summary">
            {isHam
              ? selectedHamSizes
                  .map(({ size, quantity }) => {
                    const label = hamSizes.find((hamSize) => hamSize.value === size).label;
                    return `${label} × ${quantity}`;
                  })
                  .join(" · ")
              : `${form.quantity} × ${selectedProduct?.name}`}
          </p>
          <p className="order-reference">
            {isDemoMode ? "Demo reference" : "Order reference"}: {orderId}
          </p>
          <Link className="button button-dark" to="/">
            Back to home
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="order-page page-width">
      <div className="order-heading">
        <p className="eyebrow">A few details and we&apos;ll take it from here</p>
        <h1>Place an order</h1>
        <p>Tell us what you&apos;d like from Daddy&apos;s Oven.</p>
      </div>

      <form className="order-form" onSubmit={submitOrder}>
        {isDemoMode && (
          <p className="form-demo-notice" role="note">
            POC demo: submissions only show a sample confirmation. They are not sent or saved.
          </p>
        )}
        <fieldset className="form-section">
          <legend>01 / Your details</legend>
          <div className="form-grid">
            <label className="form-field">
              <span>Name <span className="required-mark">*</span></span>
              <input
                autoComplete="name"
                maxLength="100"
                name="customerName"
                onChange={updateField}
                required
                value={form.customerName}
              />
              <FieldError>{fieldErrors.customerName}</FieldError>
            </label>
            <label className="form-field">
              <span>Phone number <span className="required-mark">*</span></span>
              <input
                autoComplete="tel"
                maxLength="30"
                name="phone"
                onChange={updateField}
                required
                type="tel"
                value={form.phone}
              />
              <FieldError>{fieldErrors.phone}</FieldError>
            </label>
            <label className="form-field form-field--wide">
              <span>Email <span className="required-mark">*</span></span>
              <input
                autoComplete="email"
                maxLength="254"
                name="email"
                onChange={updateField}
                required
                type="email"
                value={form.email}
              />
              <FieldError>{fieldErrors.email}</FieldError>
            </label>
            <label className="form-field form-field--wide">
              <span>Notes <span className="optional-label">Optional</span></span>
              <textarea
                maxLength="2000"
                name="notes"
                onChange={updateField}
                placeholder="Anything else we should know?"
                rows="3"
                value={form.notes}
              />
              <FieldError>{fieldErrors.notes}</FieldError>
            </label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>02 / Your order</legend>
          <div className="form-grid">
            <label className="form-field">
              <span>Product <span className="required-mark">*</span></span>
              <select
                name="productId"
                onChange={updateField}
                required
                value={form.productId}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>{product.name}</option>
                ))}
              </select>
              <FieldError>{fieldErrors.productId}</FieldError>
            </label>
            {!isHam && (
              <label className="form-field">
                <span>Quantity <span className="required-mark">*</span></span>
                <input
                  max="100"
                  min="1"
                  name="quantity"
                  onChange={updateField}
                  required
                  type="number"
                  value={form.quantity}
                />
                <FieldError>{fieldErrors.quantity}</FieldError>
              </label>
            )}
            {isHam && (
              <div className="form-field form-field--wide">
                <span>Ham quantities by size <span className="required-mark">*</span></span>
                <span className="form-hint">Enter a quantity for one or more sizes.</span>
                <div className="ham-quantity-grid">
                  {hamSizes.map((size) => (
                    <label className="ham-quantity-card" key={size.value}>
                      <span className="ham-quantity-label">
                        <span className="choice-title">{size.label}</span>
                        <span className="choice-detail">{size.detail}</span>
                      </span>
                      <input
                        aria-label={`${size.label} Christmas Ham quantity`}
                        max="100"
                        min="0"
                        onChange={(event) => updateHamQuantity(size.value, event)}
                        type="number"
                        value={form.hamQuantities[size.value]}
                      />
                    </label>
                  ))}
                </div>
                <FieldError>{fieldErrors.hamSizes}</FieldError>
              </div>
            )}
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>03 / Receiving your order</legend>
          <div className="form-grid">
            <div className="form-field form-field--wide">
              <span>How would you like to receive your order? <span className="required-mark">*</span></span>
              <div className="choice-grid">
                {[
                  { value: "pickup", label: "Pick up", detail: "Collect your order" },
                  { value: "delivery", label: "Delivery", detail: "Have it delivered" },
                ].map((method) => (
                  <label
                    className={`choice-card ${form.receivingMethod === method.value ? "is-selected" : ""}`}
                    key={method.value}
                  >
                    <input
                      checked={form.receivingMethod === method.value}
                      name="receivingMethod"
                      onChange={updateField}
                      required
                      type="radio"
                      value={method.value}
                    />
                    <span className="choice-title">{method.label}</span>
                    <span className="choice-detail">{method.detail}</span>
                  </label>
                ))}
              </div>
              <FieldError>{fieldErrors.receivingMethod}</FieldError>
            </div>
            {form.receivingMethod === "delivery" && (
              <label className="form-field form-field--wide">
                <span>Delivery address <span className="required-mark">*</span></span>
                <textarea
                  autoComplete="street-address"
                  maxLength="500"
                  name="deliveryAddress"
                  onChange={updateField}
                  required
                  rows="2"
                  value={form.deliveryAddress}
                />
                <FieldError>{fieldErrors.deliveryAddress}</FieldError>
              </label>
            )}
            <label className="form-field">
              <span>Preferred receiving date <span className="required-mark">*</span></span>
              <input
                min={getLocalDate()}
                name="preferredDate"
                onChange={updateField}
                required
                type="date"
                value={form.preferredDate}
              />
              <FieldError>{fieldErrors.preferredDate}</FieldError>
            </label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>04 / Payment</legend>
          <div className="form-field">
            <span>Mode of payment <span className="required-mark">*</span></span>
            <div className="choice-grid">
              {[
                { value: "qr", label: "QR payment" },
                { value: "bank-transfer", label: "Bank transfer" },
              ].map((method) => (
                <label
                  className={`choice-card ${form.paymentMethod === method.value ? "is-selected" : ""}`}
                  key={method.value}
                >
                  <input
                    checked={form.paymentMethod === method.value}
                    name="paymentMethod"
                    onChange={updateField}
                    required
                    type="radio"
                    value={method.value}
                  />
                  <span className="choice-title">{method.label}</span>
                </label>
              ))}
            </div>
            <FieldError>{fieldErrors.paymentMethod}</FieldError>
          </div>
          <div className="payment-placeholder">
            <span className="placeholder-icon" aria-hidden="true">＋</span>
            <div>
              <strong>Payment details coming soon</strong>
              <p>QR code and bank details will be added here.</p>
            </div>
          </div>
        </fieldset>

        {submitError && (
          <p className="submit-error" role="alert">{submitError}</p>
        )}
        <div className="form-submit">
          <p>
            {isDemoMode
              ? "Demo mode: this form does not create an actual order."
              : "Your order request will be saved and confirmed by Daddy's Oven."}
          </p>
          <button className="button button-dark" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? isDemoMode ? "Preparing confirmation…" : "Sending order…"
              : isDemoMode ? "Show demo confirmation" : "Submit order"}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </form>

      <footer className="site-footer">
        <Link className="text-link" to="/products">
          <span aria-hidden="true">←</span> Back to products
        </Link>
        <span>Daddy&apos;s Oven</span>
      </footer>
    </main>
  );
}
