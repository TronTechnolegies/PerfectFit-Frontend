import React, { useState } from "react";
import { FiEdit, FiTrash2, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ConfirmModal from "../common/ConfirmModal";
import Loader from "../common/Loader";

export default function CategoryTable({
  categories,
  loading,
  onEdit,
  onDelete,
}) {
  const [search, setSearch] = useState("");
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name?.toLowerCase().includes(search.toLowerCase()) ||
    cat.prefix?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedCategories = filteredCategories.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="bg-white rounded-xl border border-[#00000014] overflow-hidden">
      {/* SEARCH */}
      <div className="p-3.5 sm:p-4 border-b border-[#00000014]">
        <input
          value={search}
          onChange={handleSearchChange}
          placeholder="Search categories..."
          className="border border-[#00000014] px-3.5 sm:px-4 py-2 rounded-lg w-full md:max-w-md outline-none text-sm focus:border-pink-300 transition-all"
        />
      </div>

      {loading ? (
        <Loader />
      ) : filteredCategories.length === 0 ? (
        <div className="p-10 text-center text-gray-500 text-sm">
          No categories found.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto min-w-0">
            <table className="w-full text-sm text-left min-w-[500px]">
              <thead className="bg-[#F9FAFB] text-gray-400 border-b border-[#00000014]">
                <tr>
                  <th className="p-3.5 sm:p-4 font-medium">CATEGORY NAME</th>
                  <th className="p-3.5 sm:p-4 font-medium">PREFIX</th>
                  <th className="p-3.5 sm:p-4 font-medium text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCategories.map((cat) => (
                  <tr key={cat.id} className="border-b border-[#00000014] hover:bg-gray-50/50 transition">
                    <td className="p-3.5 sm:p-4 font-medium text-gray-800">{cat.name}</td>
                    <td className="p-3.5 sm:p-4 font-mono text-xs uppercase text-gray-500">{cat.prefix}</td>
                    <td className="p-3.5 sm:p-4">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => onEdit(cat)}
                          className="p-1.5 text-gray-400 hover:text-pink-500 hover:bg-pink-50 rounded-lg transition cursor-pointer"
                          title="Edit Category"
                        >
                          <FiEdit size={16} />
                        </button>
                        <button
                          onClick={() => setDeletingCategory(cat)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Delete Category"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {filteredCategories.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3.5 sm:p-4 border-t border-[#00000014] bg-gray-50/30">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center sm:text-left">
                {`Showing ${indexOfFirstItem + 1} to ${Math.min(indexOfLastItem, filteredCategories.length)} of ${filteredCategories.length} categories`}
              </p>

              {totalPages > 1 && (
                <div className="flex items-center flex-wrap justify-center gap-1">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="p-1.5 sm:p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    aria-label="Previous Page"
                  >
                    <FiChevronLeft size={16} />
                  </button>

                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all ${
                        currentPage === i + 1
                          ? "bg-pink-500 text-white shadow-md shadow-pink-100"
                          : "text-gray-400 hover:bg-white border border-transparent hover:border-gray-200"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    disabled={currentPage === totalPages || totalPages === 0}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="p-1.5 sm:p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    aria-label="Next Page"
                  >
                    <FiChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {deletingCategory && (
        <ConfirmModal
          title="Delete Category?"
          message={`Are you sure you want to delete "${deletingCategory.name}"? This may affect items assigned to this category.`}
          onConfirm={() => {
            onDelete(deletingCategory.id);
            setDeletingCategory(null);
          }}
          onCancel={() => setDeletingCategory(null)}
        />
      )}
    </div>
  );
}
