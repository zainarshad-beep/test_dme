const Loader = ({ style }) => {
  return (
    <div
      className={`${style} w-full flex justify-center items-center flex-col gap-2 h-full`}
    >
      <div
        className="w-20 h-20 rounded-full animate-spin
              border-4 border-solid border-blue-950 border-t-transparent"
      ></div>
      <p className="text-sm font-semibold text-blue-950">Loading...</p>
    </div>
  );
};
export default Loader;
