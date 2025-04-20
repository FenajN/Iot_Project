"use client";

import ReactPaginate from "react-paginate";

interface PaginationProps {
  pageCount: number;
  onPageChange: (selected: number) => void;
  currentPage: number; // 0-based
}

export default function Pagination({
  pageCount,
  onPageChange,
  currentPage,
}: PaginationProps) {
  return (
    <div className="flex flex-col items-end gap-2 mt-6 w-full px-16 py-4">
      {/* Page info */}
      <div className="text-gray-600 dark:text-gray-300 text-sm">
        Page <span className="font-semibold">{currentPage + 1}</span> of{" "}
        {pageCount}
      </div>

      <ReactPaginate
        previousLabel={"←"}
        nextLabel={"→"}
        breakLabel={"..."}
        pageCount={pageCount}
        forcePage={currentPage}
        marginPagesDisplayed={1}
        pageRangeDisplayed={2}
        onPageChange={(data) => onPageChange(data.selected)}
        containerClassName="inline-flex flex-wrap gap-1 items-center justify-center text-sm"
        // Each page item (wrapper)
        pageClassName="border border-gray-300 rounded-md"
        // The <a> inside each page (THIS shows the page number!)
        pageLinkClassName="px-3 py-1.5 block text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition rounded-md"
        // Highlighted active page button
        activeClassName="bg-black border-black" // Set black background for active page
        activeLinkClassName="text-black" // Set black text color for active page
        // Arrows
        previousClassName="border border-gray-300 rounded-md"
        previousLinkClassName="px-3 py-1.5 block text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition rounded-md"
        nextClassName="border border-gray-300 rounded-md"
        nextLinkClassName="px-3 py-1.5 block text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition rounded-md"
        // Dots
        breakClassName="border border-gray-300 rounded-md"
        breakLinkClassName="px-3 py-1.5 block text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800"
      />
    </div>
  );
}
