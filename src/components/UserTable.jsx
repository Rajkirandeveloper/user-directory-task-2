import { useState, useEffect, useMemo } from "react";

const API_URL = "https://jsonplaceholder.typicode.com/users";

const SortIcon = ({ active, dir }) => (
  <span className={`sort-icon ${active ? "is-active" : ""}`} aria-hidden="true">
    <span className={dir === "asc" ? "is-selected" : ""} />
    <span className={dir === "desc" ? "is-selected" : ""} />
  </span>
);

export default function UserTable() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortDir, setSortDir] = useState("asc");
  const [cityFilter, setCityFilter] = useState("All");

  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const cities = useMemo(() => {
    const all = users.map((u) => u.address.city);
    return ["All", ...Array.from(new Set(all)).sort()];
  }, [users]);

  const filtered = useMemo(() => {
    let list = [...users];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    if (cityFilter !== "All") {
      list = list.filter((u) => u.address.city === cityFilter);
    }
    list.sort((a, b) =>
      sortDir === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
    return list;
  }, [users, search, sortDir, cityFilter]);

  const toggleSort = () => setSortDir((d) => (d === "asc" ? "desc" : "asc"));

  const badge = (city) => {
    const colors = [
      { bg: "#dbeafe", text: "#1e40af" },
      { bg: "#dcfce7", text: "#14532d" },
      { bg: "#fef9c3", text: "#713f12" },
      { bg: "#fce7f3", text: "#831843" },
      { bg: "#ede9fe", text: "#3b0764" },
      { bg: "#fee2e2", text: "#7f1d1d" },
    ];
    const idx = city.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
    return colors[idx];
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-spinner" />
        <p>Fetching users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <div className="dashboard-error-icon">!</div>
        <p className="dashboard-error-title">Failed to load data</p>
        <p className="dashboard-error-text">{error}</p>
      </div>
    );
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>User Directory</h1>
        <p>
          {filtered.length} of {users.length} users - jsonplaceholder.typicode.com
        </p>
      </header>

      <section className="dashboard-controls" aria-label="User filters">
        <div className="search-control">
          <span aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="city-filter"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          aria-label="Filter by city"
        >
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <button className="sort-button" onClick={toggleSort} type="button">
          Sort: Name {sortDir === "asc" ? "A-Z" : "Z-A"}
          <SortIcon active={true} dir={sortDir} />
        </button>
      </section>

      <section className="table-shell" aria-label="Users">
        <div className="table-scroll">
          <table className="user-table">
            <colgroup>
              <col className="col-name" />
              <col className="col-email" />
              <col className="col-company" />
              <col className="col-city" />
            </colgroup>
            <thead>
              <tr>
                {[
                  { label: "Name", sortable: true },
                  { label: "Email" },
                  { label: "Company" },
                  { label: "City" },
                ].map(({ label, sortable }) => (
                  <th key={label} onClick={sortable ? toggleSort : undefined}>
                    {label}
                    {sortable && <SortIcon active={true} dir={sortDir} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No users match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((user) => {
                  const { bg, text } = badge(user.address.city);
                  return (
                    <tr key={user.id}>
                      <td data-label="Name">
                        <div className="user-cell">
                          <div className="avatar">
                            {user.name
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div>
                            <p className="user-name">{user.name}</p>
                            <p className="user-username">@{user.username}</p>
                          </div>
                        </div>
                      </td>
                      <td data-label="Email">
                        <a href={`mailto:${user.email}`} className="email-link">
                          {user.email}
                        </a>
                      </td>
                      <td data-label="Company">
                        <p className="company-name">{user.company.name}</p>
                        <p className="company-phrase">{user.company.catchPhrase}</p>
                      </td>
                      <td data-label="City">
                        <span className="city-badge" style={{ backgroundColor: bg, color: text }}>
                          {user.address.city}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="dashboard-footer">Data from JSONPlaceholder - {new Date().getFullYear()}</p>
    </main>
  );
}
