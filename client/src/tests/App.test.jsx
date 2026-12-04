import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import ContactSection from "../components/ContactSection";
import { ThemeProvider } from "../context/ThemeContext";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import * as inquiryApi from "../api/inquiryApi";
import * as authApi from "../api/authApi";

vi.mock("../api/inquiryApi", async () => {
  const actual = await vi.importActual("../api/inquiryApi");
  return {
    ...actual,
    submitInquiry: vi.fn(),
  };
});

vi.mock("../api/authApi", async () => {
  const actual = await vi.importActual("../api/authApi");
  return {
    ...actual,
    fetchCurrentUser: vi.fn(),
    loginUser: vi.fn(),
  };
});

const renderWithProviders = (ui, initialEntries = ["/"]) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>{ui}</ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
};

describe("FlowCRM Frontend Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    authApi.fetchCurrentUser.mockRejectedValue(new Error("Unauthorized"));
  });

  it("renders public SaaS landing page sections and persists public theme toggle", async () => {
    renderWithProviders(<App />, ["/"]);
    expect(
      screen.getByRole("heading", {
        name: /Turn inbound business inquiries into/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Built for real revenue operations/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Simple, transparent plan tiers/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently asked questions/i)).toBeInTheDocument();

    const themeButtons = screen.getAllByRole("button", {
      name: /Switch to dark mode/i,
    });
    fireEvent.click(themeButtons[0]);
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("validates inquiry form and submits successfully with Reference ID confirmation", async () => {
    inquiryApi.submitInquiry.mockResolvedValue({
      data: {
        success: true,
        message: "Thank you!",
        data: {
          _id: "507f1f77bcf86cd799439011",
          referenceId: "INQ-261204-TEST1",
          fullName: "Priya Nair",
          companyName: "Acme Corp",
        },
      },
    });

    renderWithProviders(<ContactSection />);

    // Submit empty form -> shows inline validation errors
    fireEvent.click(screen.getByRole("button", { name: /Submit Inquiry/i }));
    expect(
      await screen.findByText(/Full name must be at least 2 characters/i),
    ).toBeInTheDocument();

    // Fill all fields
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Priya Nair" },
    });
    fireEvent.change(screen.getByLabelText(/Company Name/i), {
      target: { value: "Acme Corp" },
    });
    fireEvent.change(screen.getByLabelText(/Work Email/i), {
      target: { value: "priya@acme.io" },
    });

    // Open searchable country selector and pick India
    fireEvent.click(screen.getByRole("button", { name: /Country/i }));
    const searchInput = screen.getByPlaceholderText(/Search country/i);
    fireEvent.change(searchInput, { target: { value: "India" } });
    fireEvent.click(screen.getByRole("button", { name: /India/i }));

    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: "+91 9876543210" },
    });
    fireEvent.change(screen.getByLabelText(/Industry/i), {
      target: { value: "SaaS & Software" },
    });
    fireEvent.change(screen.getByLabelText(/Company Size/i), {
      target: { value: "51–200 Employees" },
    });
    fireEvent.change(screen.getByLabelText(/How can we help/i), {
      target: {
        value: "Looking for enterprise demo and pricing for 30 sales reps.",
      },
    });

    fireEvent.click(screen.getByRole("button", { name: /Submit Inquiry/i }));

    await waitFor(() => {
      expect(inquiryApi.submitInquiry).toHaveBeenCalledTimes(1);
    });

    expect(await screen.findByText("INQ-261204-TEST1")).toBeInTheDocument();
  });

  it("redirects unauthenticated visitors from /admin to /admin/login and displays login errors cleanly", async () => {
    authApi.loginUser.mockRejectedValue({
      response: { data: { message: "Invalid email or password." } },
    });

    renderWithProviders(<App />, ["/admin"]);
    expect(
      await screen.findByText(/Sign in to Lead Management CRM/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Work Email/i), {
      target: { value: "admin@flowcrm.test" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "WrongPassword123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In to CRM/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password.",
    );
  });

  it("renders 404 NotFound page for unknown routes", async () => {
    renderWithProviders(<App />, ["/non-existent-route"]);
    expect(await screen.findByText(/Page not found/i)).toBeInTheDocument();
  });
});
