import React, { useState, useEffect } from "react";
import useUpdateCommission from "../Services/useUpdateCommission";
import useUpdatePlatformFee from "../Services/useUpdatePlatformFee";
import useUpdateTransactionFee from "../Services/useUpdateTransactionFee";
import useGetDefaultCommission from "../Services/useGetDefaultCommission";
import useGetDefaultPlatformFee from "../Services/useGetDefaultPlatformFee";
import useGetDefaultTransactionFee from "../Services/useGetDefaultTransactionFee";
import Loader from "../Components/Loader";

export default function FeeSettings() {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    Commission: "",
    platformFee: "",
    leadTransactionFee: "",
  });
  const [tempData, setTempData] = useState({ ...formData });
  const [saveStatus, setSaveStatus] = useState({ type: '', message: '' });

  // ✅ Get Defaults
  const { data: defaultCommission, isLoading: isCommissionFetching } =
    useGetDefaultCommission();

  const { data: defaultPlatformFee, isLoading: isPlatformFeeFetching } =
    useGetDefaultPlatformFee();

  const { data: defaultTransactionFee, isLoading: isTransactionFeeFetching } =
    useGetDefaultTransactionFee();

  // ✅ Hooks for updating
  const { mutate: updateCommission, isLoading: isCommissionLoading } =
    useUpdateCommission();
  const { mutate: updatePlatformFee, isLoading: isPlatformFeeLoading } =
    useUpdatePlatformFee();
  const { mutate: updateTransactionFee, isLoading: isTransactionFeeLoading } =
    useUpdateTransactionFee();

  // ✅ Update local state when API data is fetched
  useEffect(() => {
    if (defaultCommission || defaultPlatformFee || defaultTransactionFee) {
      setFormData({
        Commission: defaultCommission?.commission || "",
        platformFee: defaultPlatformFee?.amount || "",
        leadTransactionFee:
          defaultTransactionFee?.transaction_fee_percent || "",
      });
      setTempData({
        Commission: defaultCommission?.commission || "",
        platformFee: defaultPlatformFee?.amount || "",
        leadTransactionFee:
          defaultTransactionFee?.transaction_fee_percent || "",
      });
    }
  }, [defaultCommission, defaultPlatformFee, defaultTransactionFee]);

  const handleEdit = () => {
    setTempData({ ...formData });
    setEditing(true);
    setSaveStatus({ type: '', message: '' });
  };

  const handleCancel = () => {
    setEditing(false);
    setTempData({ ...formData });
    setSaveStatus({ type: '', message: '' });
  };

  const handleSave = () => {
    const updates = [];
    
    if (tempData.Commission !== formData.Commission) {
      updates.push(
        new Promise((resolve) => {
          updateCommission(tempData.Commission, {
            onSuccess: () => {
              setFormData((prev) => ({ ...prev, Commission: tempData.Commission }));
              resolve();
            },
            onError: () => resolve(),
          });
        })
      );
    }

    if (tempData.platformFee !== formData.platformFee) {
      updates.push(
        new Promise((resolve) => {
          updatePlatformFee(tempData.platformFee, {
            onSuccess: () => {
              setFormData((prev) => ({
                ...prev,
                platformFee: tempData.platformFee,
              }));
              resolve();
            },
            onError: () => resolve(),
          });
        })
      );
    }

    if (tempData.leadTransactionFee !== formData.leadTransactionFee) {
      updates.push(
        new Promise((resolve) => {
          updateTransactionFee(tempData.leadTransactionFee, {
            onSuccess: () => {
              setFormData((prev) => ({
                ...prev,
                leadTransactionFee: tempData.leadTransactionFee,
              }));
              resolve();
            },
            onError: () => resolve(),
          });
        })
      );
    }

    if (updates.length > 0) {
      Promise.all(updates).then(() => {
        setEditing(false);
        setSaveStatus({ type: 'success', message: 'Fee settings updated successfully!' });
        setTimeout(() => setSaveStatus({ type: '', message: '' }), 3000);
      });
    } else {
      setEditing(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Allow only numbers and decimal point
    const sanitizedValue = value.replace(/[^0-9.]/g, '');
    setTempData((prev) => ({ ...prev, [name]: sanitizedValue }));
  };

  const formatPercentage = (value) => {
    return value ? `${value}%` : '';
  };

  const formatCurrency = (value) => {
    return value ? `$${value}` : '';
  };

  const isLoading =
    isCommissionFetching || isPlatformFeeFetching || isTransactionFeeFetching;
  const isSaving = isCommissionLoading || isPlatformFeeLoading || isTransactionFeeLoading;

  if (isLoading) {
    return (
      <div className="min-h-64 flex items-center justify-center">
        <div className="text-center">
          <Loader />
          <p className="mt-3 text-gray-600">Loading fee settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Commission & Fee Management
        </h1>
        <p className="text-gray-600">
          Manage commission rates and platform fees for your business
        </p>
      </div>

      {/* Status Message */}
      {/* {saveStatus.message && (
        <div className={`mb-6 p-4 rounded-lg border ${
          saveStatus.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-blue-50 border-blue-200 text-blue-700'
        }`}>
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {saveStatus.message}
          </div>
        </div>
      )} */}

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          {/* Lead Commission */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Lead Commission
              </div>
            </label>
            <div className="relative">
              <input
                type="text"
                name="Commission"
                value={editing ? tempData.Commission : formData.Commission}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter commission percentage"
                className={`w-full pl-10 pr-4 py-3 text-lg font-medium rounded-lg border transition-all duration-200 ${
                  editing
                    ? "border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white"
                    : "bg-gray-50 border-gray-200 cursor-not-allowed"
                }`}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 text-lg">%</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">Percentage applied to lead sales</p>
          </div>

          {/* Platform Fee */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                Platform Fee (DME)
              </div>
            </label>
            <div className="relative">
              <input
                type="text"
                name="platformFee"
                value={editing ? tempData.platformFee : formData.platformFee}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter platform fee amount"
                className={`w-full pl-8 pr-4 py-3 text-lg font-medium rounded-lg border transition-all duration-200 ${
                  editing
                    ? "border-green-300 focus:border-green-500 focus:ring-4 focus:ring-green-100 bg-white"
                    : "bg-gray-50 border-gray-200 cursor-not-allowed"
                }`}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 text-lg">$</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">Fixed fee for platform usage</p>
          </div>

          {/* Lead Transaction Fee */}
          <div className="mb-2">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-purple-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Lead Transaction Fee
              </div>
            </label>
            <div className="relative">
              <input
                type="text"
                name="leadTransactionFee"
                value={
                  editing ? tempData.leadTransactionFee : formData.leadTransactionFee
                }
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter transaction fee percentage"
                className={`w-full pl-10 pr-4 py-3 text-lg font-medium rounded-lg border transition-all duration-200 ${
                  editing
                    ? "border-purple-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 bg-white"
                    : "bg-gray-50 border-gray-200 cursor-not-allowed"
                }`}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 text-lg">%</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">Percentage fee per transaction</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
          <div className="flex gap-3 justify-end">
            {!editing ? (
              <button
                onClick={handleEdit}
                className="px-6 py-2.5 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-200 flex items-center"
              >
                {/* <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg> */}
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`px-6 py-2.5 text-white font-medium rounded-lg focus:outline-none focus:ring-4 transition-all duration-200 flex items-center ${
                    isSaving
                      ? "bg-green-400 cursor-not-allowed"
                      : "bg-green-500 hover:bg-green-600 focus:ring-green-200"
                  }`}
                >
                  {isSaving ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Save Changes
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Current Values Summary */}
      {!editing && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-blue-600 text-sm font-medium">Current Commission</div>
            <div className="text-2xl font-bold text-blue-700">{formatPercentage(formData.Commission)}</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-green-600 text-sm font-medium">Platform Fee</div>
            <div className="text-2xl font-bold text-green-700">{formatCurrency(formData.platformFee)}</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="text-purple-600 text-sm font-medium">Transaction Fee</div>
            <div className="text-2xl font-bold text-purple-700">{formatPercentage(formData.leadTransactionFee)}</div>
          </div>
        </div>
      )}
    </div>
  );
}