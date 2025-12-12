import React, { useEffect, useMemo, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import avatar from "../assets/Images/demi_image.jpg";
import arrowDown from "../assets/Images/downArrowProfile.png";
import notifiIcon from "../assets/Images/Notification_icon.png";
import mastercard from "../assets/Images/mastercard.png";
import unionpay from "../assets/Images/unionpay.svg";
import jcb from "../assets/Images/jcb.svg";
import dinners from "../assets/Images/payment-card-diners-club.svg";
import discover from "../assets/Images/discover.svg";
import americanexpress from "../assets/Images/american-express.svg";
import visa from "../assets/Images/visa.svg";
import { Navigate, NavLink, useNavigate } from "react-router-dom";
import Navbar from "../Components/Navbar";
import useGETPAYMENTCARDS from "../Services/useGetPaymentCards";
import useDeletePaymentCard from "../Services/useDelPaymentCard";
import Loader from "../Components/Loader";
import { toast } from "react-hot-toast"; // Import toast for notifications
import { useLocation } from "react-router-dom";
import useCreateTransaction from "../Services/useCreateTransaction";

const ChangePaymetMethod = () => {
  const location = useLocation();
  const initialLeadId = location.state?.leadId;

  const [leadId, setLeadId] = useState(() => {
    // If state passed, use and store it
    if (initialLeadId) {
      localStorage.setItem("leadId", initialLeadId);
      return initialLeadId;
    }

    // Else fallback to stored value
    const stored = localStorage.getItem("leadId");
    return stored ? parseInt(stored) : null;
  });

  useEffect(() => {
    if (!leadId) {
      toast.error("Missing lead info. Please go back and select a lead.");
      navigate(
        detail?.is_admin
          ? "/admin/shop"
          : detail?.is_dfc
          ? "/agency/shop"
          : "/dme/marketplace"
      );
    }
  }, [leadId]);

  const [showAddCard, setShowAddCard] = useState(false);
  const navigate = useNavigate();
  const [selectedCardId, setSelectedCardId] = useState(null);
  const setSelectedCard = (id) => {
    setSelectedCardId(id);
  };
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const token = useMemo(() => localStorage.getItem("token"), []);
  const {
    data: cards = [],
    isLoading,
    isError,
  } = useGETPAYMENTCARDS(detail, token);
  const [localCards, setLocalCards] = useState([]);

  useEffect(() => {
    if (cards.length) {
      setLocalCards(cards);
      if (!selectedCardId) {
        setSelectedCardId(cards[0].payment_profile_id);
      }
    } else if (!cards.length && isError) {
      detail?.is_admin && navigate("/admin/addpaymentmethods");
      detail?.is_dfc && navigate("/agency/addpaymentmethods");
      detail?.is_dme && navigate("/dme/addpaymentmethods");
      // toast.error("No payment profiles found");
    }
  }, [cards, isError]);

  const { mutate: deleteCard } = useDeletePaymentCard();

  const { mutate: createTransaction } = useCreateTransaction((data) => {
    // onSuccess
    navigate(
      detail?.is_admin
        ? "/admin/paymenthistory"
        : detail?.is_dfc
        ? "/agency/payment-history"
        : "/dme/paymenthistory"
    );
  });

  const removeCard = (card) => {
    const payload = {
      payment_profile_id: card.payment_profile_id,
      customer_profile_id: card.customer_profile_id,
    };

    setLocalCards((prev) =>
      prev.filter((c) => c.payment_profile_id !== card.payment_profile_id)
    );
    deleteCard(payload);
    toast.success("Card deleted successfully!");
  };
  if (isLoading) {
    return <Loader style="h-full" />;
  }
  const formatCardNumber = (number) => {
    const formattedNumber = number
      .replace(/\D/g, "")
      .replace(/(.{4})/g, "$1 ")
      .trim();
    return formattedNumber;
  };
  const getCardIcon = (cardNumber) => {
    const cardType = detectCardType(cardNumber);
    return cardTypeIcons[cardType] || mastercard;
  };

  const detectCardType = (number) => {
    const cardPatterns = {
      visa: /^4[0-9]{0,}$/,
      mastercard: /^(5[1-5]|2[2-7])[0-9]{0,}$/,
      "american-express": /^3[47][0-9]{0,}$/,
      discover: /^6(?:011|5[0-9]{2})[0-9]{0,}$/,
      "diners-club": /^3(?:0[0-5]|[68][0-9])[0-9]{0,}$/,
      jcb: /^(?:2131|1800|35\d{3})\d{0,}$/,
      unionpay: /^(62|81)[0-9]{0,}$/,
    };

    const cleaned = number.replace(/\s+/g, "").replace(/-/g, "");

    for (const type in cardPatterns) {
      if (cardPatterns[type].test(cleaned)) {
        return type;
      }
    }
    return "unknown";
  };
  const cardTypeIcons = {
    visa,
    mastercard,
    "american-express": americanexpress,
    discover,
    "diners-club": dinners,
    jcb,
    unionpay,
  };

  const handlePayNow = () => {
    if (!selectedCardId || !leadId) {
      toast.error("Please select a card or missing lead information.");
      return;
    }

    const payload = {
      prescription: leadId,
      payment_profile_id: selectedCardId,
      ...(detail?.is_dfc && { dfc: detail.id }),
      ...(detail?.is_dme && { dmeuser: detail.id }),
      ...(detail?.is_admin && { admin: detail.id }),
    };

    createTransaction(payload);
  };

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8 mb-10 ">
      <Navbar />
      <div className="pt-6 ">
        <div className="flex  items-center mb-8">
          <div>
            <h1 className="font-semibold text-2xl text-gray-800">
              Select Payment Method
            </h1>
          </div>
        </div>
        <div className="flex  items-center mb-5">
          <p className="font-light text-sm text-[#111217]">Payment Method</p>
        </div>
        <div className="space-y-4 w-full sm:w-3/4">
          {localCards.map((card, index) => (
            <div
              key={index}
              className={`flex flex-col sm:flex-row items-center justify-between border rounded-lg px-4 py-3 ${
                selectedCardId === card.payment_profile_id
                  ? "border-[#112547]"
                  : "border-gray-200"
              }`}
              onClick={() => setSelectedCard(card.payment_profile_id)}
            >
              <div className="flex flex-col sm:flex-row  items-center gap-3">
                <img
                  src={getCardIcon(card.card_last_four)}
                  alt="Card"
                  className="w-9 h-9"
                />

                <div>
                  <p className="font-semibold text-sm">
                    {card.cardholder_name}
                  </p>
                  <p className="text-sm text-gray-400">
                    **** **** **** {card.card_last_four}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  onClick={() => removeCard(card)}
                  className="text-sm border border-[#112547] text-[#001133] px-3 py-1 rounded-full hover:bg-[#001133] hover:text-white transition"
                >
                  Remove
                </button>
                <button>
                  {selectedCardId === card.payment_profile_id ? (
                    <FaCheckCircle className="text-[#001133] text-lg" />
                  ) : (
                    <div className="w-4 h-4 border border-[#112547] rounded-full"></div>
                  )}
                </button>
              </div>
            </div>
          ))}

          <div className="mt-8 text-center mb-10 flex justify-end gap-5">
            {localCards.length < 4 && (
              <NavLink
                to={
                  detail?.is_admin
                    ? "/admin/addpaymentmethods"
                    : detail?.is_dfc
                    ? "/agency/addpaymentmethods"
                    : "/dme/addpaymentmethods"
                }
                className="bg-[#112547] text-white px-6 py-2 rounded-full text-sm hover:opacity-90 transition  mb-8 "
              >
                Add<span className="hidden sm:inline"> Card</span>
              </NavLink>
            )}
            <NavLink
              className="bg-[#112547] text-white px-6 py-2 rounded-full text-sm hover:opacity-90 transition  mb-8"
              onClick={handlePayNow}
            >
              Pay Now
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePaymetMethod;
