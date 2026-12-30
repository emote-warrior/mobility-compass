/*
  Sends one person's answers to a Google Form, and only when that person presses the button for it.
  The link of the form is in content.js. The README says how to change it or switch the sending off.
*/

const SENDING = (() => {
  const VERSION = 1; // raise this when the questions, their order or their options change

  /* The names of the columns, in the order of the line. */
  function columns(questions) {
    return ["version", "time", ...questions.map((q) => q.id), "place"];
  }

  /*
    One line of text, with commas between the values. time is 1 when a browser tab sends for the
    first time, 2 for the second, and so on. Only letters are kept of the place, so an email
    address or a phone number typed there by mistake does not get through whole.
  */
  function line(questions, answers, time, place) {
    const words = place.replace(/[^\p{L}\p{M}'’-]+/gu, " ").replace(/^[^\p{L}]+/u, "").trim().slice(0, 40);
    return [VERSION, time, ...questions.map((q) => answers[q.id]), words].join(",");
  }

  /* Reads the address to send to and the name of the field from the form's pre-filled link. */
  function target(link) {
    const found = /^https:\/\/docs\.google\.com\/forms\/d\/e\/([\w-]+)\/viewform\?(?:.*&)?(entry\.\d+)=/.exec(link);
    return found && { address: `https://docs.google.com/forms/d/e/${found[1]}/formResponse`, field: found[2] };
  }

  /* Google does not tell other pages whether a form took the answers. This fails only if nothing could be sent. */
  function send(to, text) {
    return fetch(to.address, {
      method: "POST",
      mode: "no-cors",
      credentials: "omit",
      body: new URLSearchParams({ [to.field]: text }),
    });
  }

  return { columns, line, target, send };
})();

if (typeof module !== "undefined") module.exports = SENDING;
