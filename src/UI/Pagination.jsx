import React from "react";
import { IoIosArrowRoundBack, IoIosArrowRoundForward } from "react-icons/io";

const Pagination = () => {
  return (
    <div className=" flex justify-center items-center">
      <div className="flex gap-1">
        <button
          // onClick={handlePreviousPage}
          disabled={true}
          className="bg-slate-200   p-2   disabled:bg-blue-700 disabled:cursor-not-allowed hover:bg-btn-primary hover:text-white hover:cursor-pointer"
        >
          <IoIosArrowRoundBack />
        </button>
        <div className="flex items-center px-1">{1}</div>
        <button
          // onClick={handleNextPage}
          disabled={true}
          className="bg-slate-200   p-2    disabled:bg-blue-700 disabled:cursor-not-allowed hover:bg-btn-primary hover:text-white hover:cursor-pointer"
        >
          <IoIosArrowRoundForward />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
