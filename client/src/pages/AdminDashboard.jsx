import { useEffect, useState } from "react";
import { getAllInquiries, deleteInquiry } from "../api/inquiryApi";
import {
  Search,
  Users,
  Globe,
  Building2,
  Trash2,
  Moon,
  Sun,
} from "lucide-react";

const AdminDashboard = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("All");
  const [industryFilter, setIndustryFilter] = useState("All");
  const [sizeFilter, setSizeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  // Independent Admin Theme
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("admin-theme") === "dark";
  });

  useEffect(() => {
    localStorage.setItem("admin-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = async () => {
    try {
      const { data } = await getAllInquiries();
      setInquiries(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this inquiry?",
    );

    if (!confirmed) return;

    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.error(error);
      alert("Failed to delete inquiry.");
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setCountryFilter("All");
    setIndustryFilter("All");
    setSizeFilter("All");
    setSortBy("Newest");
  };

  const filteredInquiries = inquiries.filter((inquiry) => {
    const query = search.toLowerCase();

    const matchesSearch =
      inquiry.fullName.toLowerCase().includes(query) ||
      inquiry.companyName.toLowerCase().includes(query) ||
      inquiry.email.toLowerCase().includes(query);

    const matchesCountry =
      countryFilter === "All" || inquiry.country === countryFilter;

    const matchesIndustry =
      industryFilter === "All" || inquiry.industry === industryFilter;

    const matchesSize =
      sizeFilter === "All" || inquiry.companySize === sizeFilter;

    return matchesSearch && matchesCountry && matchesIndustry && matchesSize;
  });

  const total = inquiries.length;
  const countries = new Set(inquiries.map((i) => i.country)).size;
  const industries = new Set(inquiries.map((i) => i.industry)).size;
  const countryOptions = ["All", ...new Set(inquiries.map((i) => i.country))];

  const industryOptions = ["All", ...new Set(inquiries.map((i) => i.industry))];

  const companySizeOptions = [
    "All",
    ...new Set(inquiries.map((i) => i.companySize)),
  ];

  const sortedInquiries = [...filteredInquiries].sort((a, b) => {
    switch (sortBy) {
      case "Newest":
        return new Date(b.createdAt) - new Date(a.createdAt);

      case "Oldest":
        return new Date(a.createdAt) - new Date(b.createdAt);

      case "A-Z":
        return a.fullName.localeCompare(b.fullName);

      case "Z-A":
        return b.fullName.localeCompare(a.fullName);

      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div
        className={`flex min-h-screen items-center justify-center transition-colors ${
          darkMode ? "bg-zinc-950" : "bg-zinc-50"
        }`}
      >
        <p
          className={`text-lg font-medium ${
            darkMode ? "text-zinc-300" : "text-zinc-600"
          }`}
        >
          Loading inquiries...
        </p>
      </div>
    );
  }

  return (
    <section
      className={`min-h-screen px-4 py-10 transition-colors duration-300 sm:px-6 sm:py-16 ${
        darkMode ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1
              className={`text-3xl font-semibold tracking-tight sm:text-4xl ${
                darkMode ? "text-white" : "text-zinc-950"
              }`}
            >
              Admin Dashboard
            </h1>

            <p
              className={`mt-2 text-sm sm:text-base ${
                darkMode ? "text-zinc-400" : "text-zinc-600"
              }`}
            >
              Manage customer inquiries submitted through your website.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`rounded-xl border p-2 transition ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-yellow-400 hover:bg-zinc-800"
                  : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100"
              }`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div
              className={`rounded-full border px-4 py-2 text-sm ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-zinc-300"
                  : "border-zinc-200 bg-white text-zinc-600"
              }`}
            >
              {total} Total Inquiries
            </div>
          </div>
        </div>

        {/* Stats */}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Total Inquiries",
              value: total,
              icon: Users,
            },
            {
              title: "Countries",
              value: countries,
              icon: Globe,
            },
            {
              title: "Industries",
              value: industries,
              icon: Building2,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className={`rounded-2xl border p-5 shadow-sm transition-all hover:-translate-y-1 ${
                  darkMode
                    ? "border-zinc-700 bg-zinc-900"
                    : "border-zinc-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className={darkMode ? "text-zinc-400" : "text-zinc-500"}>
                    {stat.title}
                  </p>

                  <div
                    className={`rounded-xl p-2 ${
                      darkMode ? "bg-zinc-800" : "bg-zinc-100"
                    }`}
                  >
                    <Icon
                      size={18}
                      className={darkMode ? "text-zinc-300" : "text-zinc-700"}
                    />
                  </div>
                </div>

                <h2
                  className={`mt-4 text-3xl font-semibold ${
                    darkMode ? "text-white" : "text-zinc-950"
                  }`}
                >
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Search + Filters */}

        <div className="mt-8 space-y-4">
          <div className="relative w-full">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              placeholder="Search by name, company or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white"
              }`}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className={`rounded-xl border p-3 transition ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-900"
              }`}
            >
              {countryOptions.map((country) => (
                <option key={country}>{country}</option>
              ))}
            </select>

            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className={`rounded-xl border p-3 transition ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-900"
              }`}
            >
              {industryOptions.map((industry) => (
                <option key={industry}>{industry}</option>
              ))}
            </select>

            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              className={`rounded-xl border p-3 transition ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-900"
              }`}
            >
              {companySizeOptions.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`rounded-xl border p-3 transition ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-900"
              }`}
            >
              <option>Newest</option>
              <option>Oldest</option>
              <option>A-Z</option>
              <option>Z-A</option>
            </select>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className={darkMode ? "text-zinc-400" : "text-zinc-500"}>
              Showing {sortedInquiries.length} of {total}
            </p>

            <button
              onClick={handleResetFilters}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800"
                  : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Desktop Table */}

        <div
          className={`mt-8 hidden overflow-hidden rounded-2xl border shadow-sm lg:block ${
            darkMode
              ? "border-zinc-700 bg-zinc-900"
              : "border-zinc-200 bg-white"
          }`}
        >
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full">
              <thead
                className={
                  darkMode
                    ? "border-b border-zinc-700 bg-zinc-800"
                    : "border-b border-zinc-200 bg-zinc-100"
                }
              >
                <tr
                  className={`text-left text-sm font-semibold ${
                    darkMode ? "text-zinc-300" : "text-zinc-700"
                  }`}
                >
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Country</th>
                  <th className="px-6 py-4">Industry</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {sortedInquiries.map((inquiry) => (
                  <tr
                    key={inquiry._id}
                    className={`border-b transition ${
                      darkMode
                        ? "border-zinc-800 hover:bg-zinc-800/60"
                        : "border-zinc-100 hover:bg-zinc-50"
                    }`}
                  >
                    <td
                      className={`px-6 py-5 font-medium ${
                        darkMode ? "text-white" : "text-zinc-900"
                      }`}
                    >
                      {inquiry.fullName}
                    </td>

                    <td
                      className={`px-6 py-5 ${
                        darkMode ? "text-zinc-300" : "text-zinc-700"
                      }`}
                    >
                      {inquiry.companyName}
                    </td>

                    <td
                      className={`px-6 py-5 ${
                        darkMode ? "text-zinc-400" : "text-zinc-600"
                      }`}
                    >
                      {inquiry.email}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          darkMode
                            ? "bg-zinc-800 text-zinc-300"
                            : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {inquiry.country}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs ${
                          darkMode
                            ? "border-zinc-600 text-zinc-300"
                            : "border-zinc-300 text-zinc-700"
                        }`}
                      >
                        {inquiry.industry}
                      </span>
                    </td>

                    <td
                      className={`px-6 py-5 ${
                        darkMode ? "text-zinc-400" : "text-zinc-500"
                      }`}
                    >
                      {new Date(inquiry.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    <td className="px-6 py-5 text-center">
                      <button
                        onClick={() => handleDelete(inquiry._id)}
                        className={`rounded-lg p-2 text-red-500 transition ${
                          darkMode ? "hover:bg-red-900/20" : "hover:bg-red-50"
                        }`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Empty State */}

          {filteredInquiries.length === 0 && (
            <div className="py-16 text-center">
              <Search
                size={40}
                className={`mx-auto mb-4 ${
                  darkMode ? "text-zinc-600" : "text-zinc-300"
                }`}
              />

              <h3
                className={`font-medium ${
                  darkMode ? "text-zinc-200" : "text-zinc-700"
                }`}
              >
                No inquiries found
              </h3>

              <p
                className={`mt-2 text-sm ${
                  darkMode ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                Try adjusting your search.
              </p>
            </div>
          )}
        </div>

        {/* Mobile Cards */}

        <div className="mt-8 space-y-5 lg:hidden">
          {sortedInquiries.map((inquiry) => (
            <div
              key={inquiry._id}
              className={`rounded-2xl border p-5 shadow-sm ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3
                    className={`text-lg font-semibold ${
                      darkMode ? "text-white" : "text-zinc-900"
                    }`}
                  >
                    {inquiry.fullName}
                  </h3>

                  <p
                    className={`mt-1 ${
                      darkMode ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    {inquiry.companyName}
                  </p>
                </div>

                <button
                  onClick={() => handleDelete(inquiry._id)}
                  className={`rounded-lg p-2 text-red-500 transition ${
                    darkMode ? "hover:bg-red-900/20" : "hover:bg-red-50"
                  }`}
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <p
                    className={`text-xs font-medium uppercase ${
                      darkMode ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    Email
                  </p>

                  <p
                    className={`mt-1 break-all ${
                      darkMode ? "text-zinc-200" : "text-zinc-800"
                    }`}
                  >
                    {inquiry.email}
                  </p>
                </div>

                <div>
                  <p
                    className={`text-xs font-medium uppercase ${
                      darkMode ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    Date
                  </p>

                  <p
                    className={`mt-1 ${
                      darkMode ? "text-zinc-300" : "text-zinc-700"
                    }`}
                  >
                    {new Date(inquiry.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      darkMode
                        ? "bg-zinc-800 text-zinc-300"
                        : "bg-zinc-100 text-zinc-700"
                    }`}
                  >
                    {inquiry.country}
                  </span>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs ${
                      darkMode
                        ? "border-zinc-600 text-zinc-300"
                        : "border-zinc-300 text-zinc-700"
                    }`}
                  >
                    {inquiry.industry}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {filteredInquiries.length === 0 && (
            <div
              className={`rounded-2xl border py-12 text-center ${
                darkMode
                  ? "border-zinc-700 bg-zinc-900"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <Search
                size={40}
                className={`mx-auto mb-4 ${
                  darkMode ? "text-zinc-600" : "text-zinc-300"
                }`}
              />

              <h3
                className={`font-medium ${
                  darkMode ? "text-zinc-200" : "text-zinc-700"
                }`}
              >
                No inquiries found
              </h3>

              <p
                className={`mt-2 text-sm ${
                  darkMode ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                Try adjusting your search.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AdminDashboard;