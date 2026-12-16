import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ChatBubble from "./ChatBubble";

const labels = { pin: "Fixar", unpin: "Desafixar", label: "Ações", addReaction: "Reagir", reply: "Responder", thread: "Tópico", favorite: "Favoritar", forward: "Encaminhar", unfavorite: "Desfavoritar", react: "Reagir com {emoji}", comingSoon: "Em breve" };

describe("ChatBubble", () => {
  it("desafixa ao clicar no pin de uma mensagem fixada", () => {
    const onTogglePin = vi.fn();
    render(<ChatBubble author="other" state="pinned" actionLabels={labels} onTogglePin={onTogglePin}>oi</ChatBubble>);
    fireEvent.click(screen.getAllByRole("button", { name: "Desafixar" })[0]);
    expect(onTogglePin).toHaveBeenCalledTimes(1);
  });

  it("renderiza a caixa de ações com o botão de fixar", () => {
    const onTogglePin = vi.fn();
    render(<ChatBubble author="me" actionLabels={labels} onTogglePin={onTogglePin}>oi</ChatBubble>);
    expect(screen.getByRole("toolbar", { name: "Ações" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Fixar" }));
    expect(onTogglePin).toHaveBeenCalledTimes(1);
  });
});
