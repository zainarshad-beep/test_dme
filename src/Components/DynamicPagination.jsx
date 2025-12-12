import React from "react";

const DynamicPagination = ({ currentPage, totalPages, onPageChange }) => {
  const generatePaginationButtons = () => {
    const maxVisiblePages = 5;
    const pages = [];

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => onPageChange(i)}
            className={`px-3 py-1 rounded-lg ${
              currentPage === i
                ? "bg-blue-600 text-white"
                : "hover:bg-gray-100 border"
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      // Always show first page
      pages.push(
        <button
          key={1}
          onClick={() => onPageChange(1)}
          className={`px-3 py-1 rounded-lg ${
            currentPage === 1
              ? "bg-blue-600 text-white"
              : "hover:bg-gray-100 border"
          }`}
        >
          1
        </button>
      );

      let start, end;

      if (currentPage <= 3) {
        for (let i = 2; i <= Math.min(4, totalPages - 1); i++) {
          pages.push(
            <button
              key={i}
              onClick={() => onPageChange(i)}
              className={`px-3 py-1 rounded-lg ${
                currentPage === i
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-100 border"
              }`}
            >
              {i}
            </button>
          );
        }
        pages.push(<span key="ellipsis" className="px-3 py-1">...</span>);
      } else if (currentPage >= totalPages - 2) {
        pages.push(<span key="ellipsis" className="px-3 py-1">...</span>);
        for (let i = totalPages - 2; i < totalPages; i++) {
          pages.push(
            <button
              key={i}
              onClick={() => onPageChange(i)}
              className={`px-3 py-1 rounded-lg ${
                currentPage === i
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-100 border"
              }`}
            >
              {i}
            </button>
          );
        }
      } else {
        pages.push(<span key="ellipsis-start" className="px-3 py-1">...</span>);
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(
            <button
              key={i}
              onClick={() => onPageChange(i)}
              className={`px-3 py-1 rounded-lg ${
                currentPage === i
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-100 border"
              }`}
            >
              {i}
            </button>
          );
        }
        pages.push(<span key="ellipsis-end" className="px-3 py-1">...</span>);
      }

      // Always show last page
      pages.push(
        <button
          key={totalPages}
          onClick={() => onPageChange(totalPages)}
          className={`px-3 py-1 rounded-lg ${
            currentPage === totalPages
              ? "bg-blue-600 text-white"
              : "hover:bg-gray-100 border"
          }`}
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="flex gap-1">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 rounded-lg border hover:bg-gray-100 disabled:opacity-50"
      >
        Previous
      </button>

      {generatePaginationButtons()}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages || totalPages === 0}
        className="px-3 py-1 rounded-lg border hover:bg-gray-100 disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
};

export default DynamicPagination;