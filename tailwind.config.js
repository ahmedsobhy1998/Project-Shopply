/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}",   // ← Critical: includes .html and .ts files
    "./src/**/*.component.{html,ts}",
    "./node_modules/flowbite/**/*.js" // optional if using Flowbite JS
  ],
  theme: {
    extend: {},
    container: {
      center: true,
    }
  },
  plugins: [require('flowbite/plugin')],
}

