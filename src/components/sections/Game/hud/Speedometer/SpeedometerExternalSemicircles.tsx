export default function SpeedometerExternalSemicircles() {
  return (
    <>
      <svg
        className="absolute inset-0 w-full h-full rotate-135"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="49"
          pathLength="360"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.6"
          strokeDasharray="270 90"
          className="text-white/20"
        />
      </svg>

      <svg
        className="absolute inset-0 w-full h-full rotate-135"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="48"
          pathLength="360"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeDasharray="270 90"
          className="text-white"
        />
      </svg>

      <svg
        className="absolute inset-0 w-full h-full rotate-355"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="48"
          pathLength="360"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeDasharray="50 900"
          className="text-red-600"
        />
      </svg>
    </>
  );
}
