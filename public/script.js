document.getElementById('invoice-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const client = this.client.value;
    const date = this.date.value;
    const amount = this.amount.value;
    const response = await fetch('/api/invoice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client, date, amount })
    });
    if (response.ok) {
        const { pdfUrl } = await response.json();
        document.getElementById('invoice-preview').innerHTML = `<a href="${pdfUrl}" target="_blank">Download PDF Invoice</a>`;
    } else {
        document.getElementById('invoice-preview').innerHTML = 'Error generating invoice.';
    }
});
