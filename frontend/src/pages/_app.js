// pages/_app.js
import '../styles/globals.css'; // Your global styles

function MyApp({ Component, pageProps }) {
  // Use a conditional `getLayout` function provided by the page component.
  // If a page defines `Component.getLayout`, that function will wrap the page.
  // Otherwise, the page is rendered directly without a specific layout.
  const getLayout = Component.getLayout || ((page) => page);

  // This is the crucial part:
  // We pass the Component and pageProps to the getLayout function.
  return getLayout(<Component {...pageProps} />);
}

export default MyApp;