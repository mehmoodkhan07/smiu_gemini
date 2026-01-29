export async function chatWithModel(messages: any[]) {
    const res = await fetch("http://localhost:1234/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "chatgpt-5-0.5b",
        messages,
        stream: false
      })
    });
  
    const data = await res.json();
    return data.choices[0].message.content;
  }
  