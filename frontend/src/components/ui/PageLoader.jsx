// components/ui/PageLoader.jsx
const PageLoader = ({ message = "Loading..." }) => (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <aside className="bg-gray-900 text-white w-full lg:w-64 p-6 hidden lg:flex flex-col shadow-lg">
        {/* Optional: <Sidebar /> or leave empty for generic use */}
      </aside>
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="flex flex-col items-center animate-pulse text-lg text-gray-600">
          <svg
            className="animate-spin h-10 w-10 text-indigo-500 mb-3"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          {message}
        </div>
      </main>
    </div>
  );
  
  export default PageLoader;
  