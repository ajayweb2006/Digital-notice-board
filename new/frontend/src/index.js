import React from 'react';
import ReactDOM from 'react-dom/client'; // Import createRoot from 'react-dom/client'
 // Import global styles
import App from './App'; // Main App component

// Get the root element from the HTML file
const rootElement = document.getElementById('root');
if (rootElement) {
  // Use createRoot to render the app
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
