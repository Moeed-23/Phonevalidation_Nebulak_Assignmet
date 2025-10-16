import React from 'react';

export default function Footer(){
  return (
    <footer className="mt-12 text-sm text-center text-gray-500">
      © {new Date().getFullYear()} PhoneValidate — Built with ❤️
    </footer>
  );
}
