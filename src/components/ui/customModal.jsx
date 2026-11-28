import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

function Modal({
  isOpen = false,
  onClose = () => {},
  children,
  title,
  opacity = 0.5,
  width = "max-w-lg",
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
      style={{ background: `rgba(0,0,0,${opacity})` }}
    >
      <div
        ref={modalRef}
        className={`bg-white rounded-lg shadow-lg p-6 w-[90%] ${width} relative animate-fade-in`}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-lg"
        >
          ✖
        </button>

        {title && <h2 className="text-2xl font-semibold mb-4">{title}</h2>}

        {children}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
