import React from "react";
import { Link } from "lucide-react";

const SocialMediaLinksForm = ({ socialLinks, handleSocialLinkChange }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
        <Link size={20} className="mr-3 text-purple-600" /> Social Media Links
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            LinkedIn
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
              linkedin.com/company/
            </span>
            <input
              type="text"
              value={
                socialLinks.linkedin
                  ? socialLinks.linkedin.replace("https://linkedin.com/company/", "")
                  : ""
              }
              onChange={(e) =>
                handleSocialLinkChange(
                  "linkedin",
                  `https://linkedin.com/company/${e.target.value}`
                )
              }
              className="flex-1 min-w-0 block w-full px-3 py-2 rounded-r-lg border border-gray-300 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Twitter
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
              twitter.com/
            </span>
            <input
              type="text"
              value={
                socialLinks.twitter
                  ? socialLinks.twitter.replace("https://twitter.com/", "")
                  : ""
              }
              onChange={(e) =>
                handleSocialLinkChange(
                  "twitter",
                  `https://twitter.com/${e.target.value}`
                )
              }
              className="flex-1 min-w-0 block w-full px-3 py-2 rounded-r-lg border border-gray-300 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Facebook
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
              facebook.com/
            </span>
            <input
              type="text"
              value={
                socialLinks.facebook
                  ? socialLinks.facebook.replace("https://facebook.com/", "")
                  : ""
              }
              onChange={(e) =>
                handleSocialLinkChange(
                  "facebook",
                  `https://facebook.com/${e.target.value}`
                )
              }
              className="flex-1 min-w-0 block w-full px-3 py-2 rounded-r-lg border border-gray-300 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialMediaLinksForm;