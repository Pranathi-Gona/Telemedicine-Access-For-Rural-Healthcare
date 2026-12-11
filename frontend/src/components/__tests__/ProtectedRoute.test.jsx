import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect } from "vitest";
import ProtectedRoute from "../ProtectedRoute";
import { AuthProvider } from "../../context/AuthContext";

function Protected() {
  return <div>Secret Content</div>;
}
function LoginPage() {
  return <div>Login Page</div>;
}

describe("ProtectedRoute", () => {
  it("redirects unauthenticated users to /login", () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/patient/dashboard"]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/patient/dashboard"
              element={
                <ProtectedRoute allowedRoles={["patient"]}>
                  <Protected />
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );
    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Secret Content")).not.toBeInTheDocument();
  });
});
