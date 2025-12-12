import React, { useState, useEffect } from "react";
import { PaymentInputsWrapper, usePaymentInputs } from "react-payment-inputs";
import images from "react-payment-inputs/images";
import Calendar from "rc-calendar";
import moment from "moment";
import "rc-calendar/assets/index.css";
import { CiCreditCard1 } from "react-icons/ci";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import useADDPAYMENTCARD from "./../Services/UseAddPaymentCard";
import Navbar from "../Components/Navbar";
import useredit from "../assets/Images/user-edit.png";

const AddPaymentMethod = () => {
  const [detail] = useState(() => {
    return JSON.parse(localStorage.getItem("detail")) || {};
  });
  const [form, setForm] = useState({
    cardholder_name: "",
    card_number: "",
    expiration_date: null,
    cvv: "",
  });
  const [showCalendar, setShowCalendar] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { mutate: addCard, isLoading } = useADDPAYMENTCARD((data) => {
    // toast.success("Card added successfully!");
    setForm({
      cardholder_name: "",
      card_number: "",
      expiration_date: null,
      cvv: "",
    });
    if (detail?.is_dfc) navigate("/agency/paymentmethods");
    if (detail?.is_dme) navigate("/dme/paymentmethods");
  });

  const { wrapperProps, getCardImageProps, getCardNumberProps, meta } =
    usePaymentInputs();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showCalendar && !e.target.closest(".calendar-container")) {
        setShowCalendar(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showCalendar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateForm = () => {
    const newErrors = {};
    const today = moment().startOf("day");

    // Cardholder Name validation
    if (!form.cardholder_name.trim()) {
      newErrors.cardholder_name = "Cardholder name is required";
    } else if (!/^[A-Za-z\s\-']+$/.test(form.cardholder_name.trim())) {
      newErrors.cardholder_name = "Please enter a valid name";
    }

    // Card Number validation
    const cleanedNumber = form.card_number.replace(/\s/g, "");
    if (!/^\d{13,16}$/.test(cleanedNumber)) {
      newErrors.card_number = "Card number must be 13-16 digits";
    }

    // Expiration Date validation
    if (!form.expiration_date) {
      newErrors.expiration_date = "Expiry date is required";
    } else if (form.expiration_date.isBefore(today)) {
      newErrors.expiration_date = "Card has expired";
    }

    // CVV validation
    if (!form.cvv) {
      newErrors.cvv = "CVV is required";
    } else if (!/^\d{3,4}$/.test(form.cvv)) {
      newErrors.cvv = "CVV must be 3-4 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (isSubmitting) return;

    setIsSubmitting(true);

    const formattedExpiry = form.expiration_date.format("YYYY-MM");

    const formData = {
      cardholder_name: form.cardholder_name,
      card_number: form.card_number.replace(/\s/g, ""),
      expiration_date: formattedExpiry, // Will be "YYYY-MM"
      cvv: form.cvv,
    };

    addCard(formData);
    setIsSubmitting(false);
  };

  const formatExpiryDate = (date) => {
    if (!date) return "MM/YY";
    return date.format("MM/YY"); // Displays as "08/29"
  };

  const handleDateChange = (date) => {
    setForm((prev) => ({ ...prev, expiration_date: date }));
    setShowCalendar(false);
  };

  const disabledDate = (current) => {
    // Can not select days before today
    return current && current < moment().endOf("day");
  };

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8">
      <Navbar />

      <div className="flex justify-between items-center pt-6 mb-6">
        {/* <button
          onClick={() => navigate(-1)}
          className="text-gray-600 hover:text-gray-800"
          aria-label="Go back"
        >
          ← Back
        </button> */}
        <h1 className="font-semibold text-2xl text-gray-800">
          Add New Payment Method
        </h1>
        <div className="w-8"></div>
      </div>

      <div className="w-full sm:w-3/4">
        <form
          onSubmit={handleSubmit}
          className="space-y-6"
          aria-busy={isSubmitting}
        >
          <fieldset disabled={isSubmitting}>
            {/* Cardholder Name */}
            <div>
              <label
                htmlFor="cardholder_name"
                className="block font-normal text-lg text-black"
              >
                Cardholder Name
              </label>
              <div className="w-full !p-0 !rounded-none">
                <div className="flex items-center border border-[#B4B4B4] shadow-md rounded-lg">
                  <div className="pl-3 pr-2 py-3">
                    <img
                      src={useredit}
                      className="w-6 h-6"
                      alt="User edit icon"
                    />
                  </div>
                  <input
                    id="cardholder_name"
                    type="text"
                    name="cardholder_name"
                    placeholder="Enter cardholder name"
                    value={form.cardholder_name}
                    onChange={(e) => {
                      let value = e.target.value;
                      if (
                        value === " " ||
                        (form.cardholder_name === "" && value.startsWith(" "))
                      ) {
                        return;
                      }
                      value = value.replace(/\s+/g, " ");
                      const sanitizedValue = value.replace(
                        /[^A-Za-z\s\-']/g,
                        ""
                      );
                      setForm((prev) => ({
                        ...prev,
                        cardholder_name: sanitizedValue,
                      }));
                    }}
                    className="flex-1 outline-none"
                    aria-required="true"
                    aria-invalid={!!errors.cardholder_name}
                    maxLength={50}
                  />
                </div>
              </div>
              {errors.cardholder_name && (
                <p className="text-[#c9444d] text-[0.75rem] mt-1">
                  {errors.cardholder_name}
                </p>
              )}
            </div>

            {/* Card Number */}
            <div className="mt-4">
              <label
                htmlFor="card_number"
                className="block text-lg font-normal text-black"
              >
                Card Number
              </label>
              <PaymentInputsWrapper
                {...wrapperProps}
                className="w-full !p-0 !rounded-none"
              >
                <div className="w-full !p-0 !rounded-none">
                  <div className="flex items-center border border-[#B4B4B4] shadow-md rounded-lg">
                    <div className="pl-3 pr-2 py-4">
                      {meta.cardType && !meta.error ? (
                        <svg
                          {...getCardImageProps({ images })}
                          className="w-6 h-4"
                          aria-hidden="true"
                        />
                      ) : (
                        <CiCreditCard1
                          className="w-6 h-6 text-gray-500"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <input
                      id="card_number"
                      {...getCardNumberProps({
                        value: form.card_number,
                        onChange: handleChange,
                        name: "card_number",
                      })}
                      maxLength={19}
                      placeholder="xxxx xxxx xxxx 3456"
                      className="flex-1 px-3 py-3 rounded-r-lg"
                      aria-required="true"
                      aria-invalid={!!errors.card_number}
                    />
                  </div>
                </div>
              </PaymentInputsWrapper>
              {errors.card_number && (
                <p className="text-[#c9444d] text-[0.75rem] mt-1">
                  {errors.card_number}
                </p>
              )}
            </div>

            {/* Expiry Date and CVV */}
            <div className="flex gap-4 flex-col sm:flex-row mt-4">
              <div className="w-full sm:w-1/2 relative">
                <label
                  htmlFor="expiration_date"
                  className="block font-normal text-lg text-black"
                >
                  Expiry Date
                </label>
                <div
                  className="w-full border border-[#B4B4B4] shadow-md px-3 py-3 rounded-lg mt-2 cursor-pointer flex justify-between items-center"
                  onClick={() => setShowCalendar(!showCalendar)}
                  aria-expanded={showCalendar}
                  aria-controls="expiry-calendar"
                >
                  <span>{formatExpiryDate(form.expiration_date)}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 text-gray-500 transition-transform ${
                      showCalendar ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                {showCalendar && (
                  <div className="absolute z-10 mt-1 calendar-container bg-white shadow-lg rounded-md border border-gray-200">
                    <Calendar
                      onChange={handleDateChange}
                      value={form.expiration_date}
                      disabledDate={disabledDate}
                      format="MM/YYYY"
                      showDateInput={false}
                      showToday={false}
                      mode="month"
                    />
                  </div>
                )}
                {errors.expiration_date && (
                  <p className="text-[#c9444d] text-[0.75rem] mt-1">
                    {errors.expiration_date}
                  </p>
                )}
              </div>

              <div className="w-full sm:w-1/2">
                <label
                  htmlFor="cvv"
                  className="block font-normal text-lg text-black"
                >
                  CVV
                </label>
                <input
                  id="cvv"
                  value={form.cvv}
                  name="cvv"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    setForm((prev) => ({ ...prev, cvv: value }));
                  }}
                  onKeyDown={(e) => {
                    const allowedKeys = [
                      "Backspace",
                      "Tab",
                      "Delete",
                      "ArrowLeft",
                      "ArrowRight",
                    ];
                    if (!/^\d$/.test(e.key) && !allowedKeys.includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  placeholder="123"
                  className="w-full border border-[#B4B4B4] shadow-md px-3 py-3 rounded-lg mt-2"
                  aria-required="true"
                  aria-invalid={!!errors.cvv}
                />
                {errors.cvv && (
                  <p className="text-[#c9444d] text-[0.75rem] mt-1">
                    {errors.cvv}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-16 text-center mb-10">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 text-white px-10 py-3 rounded-md text-sm hover:opacity-90 transition mb-8 disabled:opacity-70"
              >
                {isSubmitting ? "Adding..." : "Add Payment Method"}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
};

export default AddPaymentMethod;
