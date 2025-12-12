const PageCounter = ({ currentPage, totalPages, totalItems, itemsPerPage }) => {
  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(startIndex + itemsPerPage - 1, totalItems);

  return (
    <span className="text-sm text-gray-500">
      Showing <span className="font-semibold">{startIndex}</span>–
      <span className="font-semibold">{endIndex}</span> of{" "}
      <span className="font-semibold">{totalItems}</span>
    </span>
  );
};

export default PageCounter;