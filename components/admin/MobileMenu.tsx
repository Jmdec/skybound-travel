'use client'

import { AdminSidebar } from './AdminSidebar'

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
  onOpen: () => void
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={onClose} // ✅ call onClose when overlay is clicked
        />
      )}

      {/* Sidebar Drawer */}
      <div
        className={`fixed inset-y-0 left-0 w-64 bg-white z-40 transform transition-transform duration-300 md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <AdminSidebar onClose={onClose} /> {/* ✅ pass onClose so nav links close the menu */}
      </div>
    </>
  )
}