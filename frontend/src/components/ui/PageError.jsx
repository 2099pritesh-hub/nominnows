// components/ui/PageError.jsx
import { useRouter } from "next/router";
import { AlertCircle, ArrowLeft } from "lucide-react";

const PageError = ({ message = "Something went wrong.", onBack }) => {
  const router = useRouter();

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <aside className="bg-gray-900 text-white w-full lg:w-64 p-6 hidden lg:flex flex-col shadow-lg" />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md w-full">
          <AlertCircle className="w-16 h-16 mx-auto text-red-500 mb-6 drop-shadow-md" />
          <h2 className="text-2xl font-bold text-gray-800 mb-3">
            Something went wrong
          </h2>
          <p className="text-gray-600 mb-8 leading-relaxed">{message}</p>
          <button
            onClick={onBack || (() => router.back())}
            className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition duration-300 ease-in-out transform hover:-translate-y-0.5 shadow-md hover:shadow-lg"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Go Back
          </button>
        </div>
      </main>
    </div>
  );
};

export default PageError;
