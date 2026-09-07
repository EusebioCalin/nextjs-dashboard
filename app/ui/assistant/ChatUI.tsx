import { useState } from "react";
import { useChat } from "@ai-sdk/react";

export default function ChatUI() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, error, status } = useChat();
  console.log("messages", messages);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    sendMessage({ text: input });
    setInput("");
  };

  const renderedMessages = messages.map((message) => (
    <div
      key={message.id}
      className={`p-3 rounded-lg ${message.role === "user" ? "bg-blue-100" : "bg-gray-100"}`}
    >
      <p>{message.role === "user" ? "User:" : "Assistant:"}</p>

      {/* Render Generative UI based on Tool Invocations */}
      {message.parts?.map((part, index) => {
        switch (part.type) {
          case "text":
            return <span key={index}>{part.text}</span>;
          case "tool-weather":
            return (
              <pre key={`${message.id}-${index}`}>
                {JSON.stringify(part, null, 2)}
              </pre>
            );
          case "tool-getInvoiceById":
            switch (part.state) {
              case "input-available":
                return (
                  <div
                    key={index}
                    className="text-xs text-amber-600 italic my-1"
                  >
                    ⏳ Requesting invoice data...
                  </div>
                );
              case "output-available":
                const toolOutput = part.output as any;
                if (toolOutput.success) {
                  return (
                    <div
                      key={index}
                      className="text-xs text-green-600 italic my-1"
                    >
                      ✓ Retrieved invoice data
                      <div
                        key={toolOutput.invoice.invoiceId}
                        className="border rounded-lg p-4 bg-gray-50 space-y-2 my-2"
                      >
                        <p className="text-sm text-gray-500">
                          Invoice ID: {toolOutput.invoice.invoiceId}
                        </p>
                        <p className="text-sm text-gray-500">
                          Amount: ${toolOutput.invoice.total}
                        </p>
                        <p className="text-sm text-gray-500">
                          Status: {toolOutput.invoice.status}
                        </p>
                        <p className="text-sm text-gray-500">
                          Vendor: {toolOutput.invoice.customerName}
                        </p>
                      </div>
                    </div>
                  );
                } else {
                  return (
                    <div
                      key={index}
                      className="text-xs text-red-600 italic my-1"
                    >
                      ❌ Failed to retrieve invoice data: {toolOutput.message}
                    </div>
                  );
                }
              default:
                return null;
            }
          default:
            return null;
        }
      })}
    </div>
  ));

  return (
    <div className="max-w-2xl mx-auto h-full flex flex-col">
      {error && <div className="text-red-500 mb-4">Error: {error.message}</div>}

      <div className="space-y-4 mb-4 flex-1 overflow-y-auto">
        {renderedMessages}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mt-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something..."
          className="flex-1 border rounded px-3 py-2"
        />
        {status === "streaming" || status === "submitted" ? (
          <button
            type="button"
            className="bg-gray-400 text-white px-4 py-2 rounded cursor-not-allowed"
            disabled
          >
            Sending...
          </button>
        ) : (
          <button
            type="submit"
            className="bg-black text-white px-4 py-2 rounded"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}
