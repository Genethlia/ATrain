export const endpoint = 'http://localhost:8080/chat';

export async function sendMessage(message) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
      signal: controller.signal,
      redirect: 'error'
    });
    if (!response.ok) throw new Error('Server error (HTTP ' + response.status + ').');
    const data = await response.json();
    if (typeof data?.answer !== 'string' || !data.answer.trim()) {
      throw new Error('The server returned an empty or invalid answer.');
    }
    return data.answer;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('No reply after 120 seconds. Check whether the command ran before sending again.');
    if (e instanceof SyntaxError) throw new Error('The server returned invalid JSON.');
    if (e instanceof TypeError) {
      const problem = new Error('Cannot reach A-TRAIN. Check the C++ server and open this page from http://127.0.0.1:5500.');
      problem.unreachable = true;
      throw problem;
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
