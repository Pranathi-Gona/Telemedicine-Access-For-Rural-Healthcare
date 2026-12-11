import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, it, expect } from "vitest";
import i18n from "../../i18n/i18n";
import LanguageSwitcher from "../LanguageSwitcher";

describe("LanguageSwitcher", () => {
  it("renders all three language options", () => {
    render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>,
    );
    expect(screen.getByText("English")).toBeInTheDocument();
    expect(screen.getByText("हिंदी")).toBeInTheDocument();
    expect(screen.getByText("ਪੰਜਾਬੀ")).toBeInTheDocument();
  });
});
