// Where orders go: country code and number, digits only
const WHATSAPP_NUMBER = '919100962708';
const OPENS = 7 * 60 + 30;
const CLOSES = 21 * 60 + 30;

const order = new Map(); // item name -> { quantity, price }

const orderBar = document.querySelector('#order-bar');
const summary = document.querySelector('#summary');
const totalLine = document.querySelector('#total');
const problem = document.querySelector('#problem');

function orderTotals() {
    let count = 0;
    let cost = 0;
    order.forEach(({ quantity, price }) => {
        count += quantity;
        cost += quantity * price;
    });
    return { count, cost };
}

function showOrder() {
    const { count, cost } = orderTotals();

    summary.replaceChildren(...[...order].map(([item, { quantity, price }]) => {
        const row = document.createElement('li');
        const label = document.createElement('span');
        const amount = document.createElement('span');
        label.textContent = `${quantity} × ${item}`;
        amount.textContent = `₹${quantity * price}`;
        row.append(label, amount);
        return row;
    }));

    document.querySelector('#empty').hidden = count > 0;
    totalLine.hidden = count === 0;
    totalLine.innerHTML = `<span>Total</span><span>₹${cost}</span>`;
    if (count) problem.textContent = '';

    orderBar.textContent = `View order: ${count} ${count === 1 ? 'item' : 'items'}, ₹${cost}`;
    updateBar();
}

// Hide the bar while the order itself is on screen
let orderVisible = false;
function updateBar() {
    const show = order.size > 0 && !orderVisible;
    orderBar.hidden = !show;
    document.body.classList.toggle('has-order', order.size > 0);
}
new IntersectionObserver(([entry]) => {
    orderVisible = entry.isIntersecting;
    updateBar();
}, { rootMargin: '0px 0px -120px 0px' }).observe(document.querySelector('#order'));

// Plus and minus buttons for each menu item
document.querySelectorAll('.menu li').forEach((row) => {
    const { item } = row.dataset;
    const price = Number(row.dataset.price);

    const stepper = document.createElement('div');
    stepper.className = 'stepper';
    stepper.innerHTML = `
        <button type="button" class="remove" aria-label="Remove one ${item}" hidden>−</button>
        <output hidden>0</output>
        <button type="button" class="add" aria-label="Add one ${item}">+</button>`;
    row.append(stepper);

    const remove = stepper.querySelector('.remove');
    const add = stepper.querySelector('.add');
    const shown = stepper.querySelector('output');

    function change(step) {
        const quantity = Math.min(20, (order.get(item)?.quantity ?? 0) + step);
        if (quantity > 0) order.set(item, { quantity, price });
        else order.delete(item);
        shown.textContent = quantity;
        shown.hidden = remove.hidden = quantity === 0;
        if (quantity === 0) add.focus();
        showOrder();
    }
    add.addEventListener('click', () => change(1));
    remove.addEventListener('click', () => change(-1));
});

// Open or closed, in India time wherever the visitor is
function openStatus(now) {
    const india = new Date(now.getTime() + 330 * 60000);
    const minutes = india.getUTCHours() * 60 + india.getUTCMinutes();
    if (minutes >= OPENS && minutes < CLOSES) return 'Open now, until 9:30 pm';
    return minutes < OPENS ? 'Closed now, opens at 7:30 am' : 'Closed now, opens tomorrow at 7:30 am';
}
document.querySelector('#status').textContent = openStatus(new Date());

// Opens WhatsApp with the order written out
document.querySelector('#order-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (order.size === 0) {
        problem.textContent = 'Add at least one item from the menu first.';
        return;
    }
    const data = new FormData(event.target);
    const lines = [...order].map(([item, { quantity, price }]) => `${quantity} x ${item}: ₹${quantity * price}`);
    const message = [
        'Demo website order',
        ...lines,
        `Total: ₹${orderTotals().cost}`,
        `Name: ${data.get('name').trim()}`,
        `Pick up: ${data.get('pickup')}`
    ].join('\n');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});
