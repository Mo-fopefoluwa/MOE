// DRAFT wording. Text in [square brackets] needs your real details.
// {store} and {free} are filled in when the page is shown. Each section is [icon, heading, text].
export const pages = {
  about: { title: 'About', intro: 'Jewelry for your own kind of occasion.', sections: [
    ['✿', 'Our story', '{store} began with a simple idea: you shouldn’t need a special date to feel dressed up. A pair of hoops on a Tuesday counts.'],
    ['✦', 'What we love', 'Soft shine, playful shapes and pieces that layer well. We choose designs that feel feminine, modern and easy to make your own.'],
    ['♡', 'How to wear it', 'Start with one favourite, then build your stack. Mix tones, mix lengths and break the rules when it feels right.'],
    ['✈', 'Where we deliver', 'We are building our store for customers across Nigeria, with delivery fees shown by state.'] ] },
  contact: { title: 'Contact', intro: 'Questions, gift ideas or an order to check? We’d love to hear from you.', contact: true, sections: [
    ['✦', 'Order help', 'Include your order number so we can find it quickly. You can see it under My account.'],
    ['♡', 'Gifting', 'Not sure what to choose? Tell us who it’s for, their style and your budget.'],
    ['✿', 'Reply times', 'We aim to reply within [1 to 2] working days.'] ] },
  faq: { title: 'FAQ', intro: 'Quick answers before you shop.', faq: true, sections: [
    ['', 'Do I need an account to order?', 'Yes. An account keeps your addresses, orders and saved pieces together.'],
    ['', 'Can I pay online?', 'Not yet. Online payment is coming, and no money is taken when you place an order today.'],
    ['', 'Are items in my bag reserved?', 'Adding to your bag doesn’t reserve them. Placing an order holds them for 30 minutes.'],
    ['', 'How much is delivery?', 'It depends on your state and is added when your order is created. Delivery is free from {free}.'],
    ['', 'How do I find my ring size?', 'Open a ring’s page and see Size and fit, or measure the inner diameter of a ring you already wear.'],
    ['', 'How do I leave the newsletter?', 'Contact us and we’ll remove your email.'] ] },
  shipping: { title: 'Shipping', intro: 'From our hands to your jewelry box.', draft: true, sections: [
    ['✦', 'Processing', 'Orders are prepared within [1 to 2] working days after payment is confirmed.'],
    ['✈', 'Delivery times', 'Lagos: [1 to 3] working days. Other states: [3 to 7] working days.'],
    ['♡', 'Delivery fees', 'Fees depend on your state and show on your order. Delivery is free from {free}.'],
    ['✿', 'Tracking', 'When your parcel ships, the tracking number appears under My account.'],
    ['✉', 'Missed or delayed', 'Check your address and phone number, then contact us with your order number.'] ] },
  returns: { title: 'Returns', intro: 'Returns, exchanges and refunds, made clear.', draft: true, sections: [
    ['↺', 'Return window', 'Request a return within [7] days of delivery.'],
    ['✦', 'Condition', 'Items should be unworn, undamaged and in their original packaging.'],
    ['♡', 'Hygiene', '[Earrings and other pierced jewelry cannot be returned unless faulty or incorrect.]'],
    ['✿', 'Faulty or wrong item', 'Send your order number and clear photos within [48 hours] so we can put it right.'],
    ['₦', 'Refunds', 'Approved refunds go back to your original payment method within [5 to 10] working days.'] ] },
  privacy: { title: 'Privacy', intro: 'What we collect, why, and your choices.', draft: true, sections: [
    ['✦', 'What we collect', 'Your name, email, phone, delivery addresses, orders, saved pieces and newsletter signup.'],
    ['✿', 'Why', 'To run your account, prepare and deliver orders, and send updates you asked for.'],
    ['♡', 'Who helps us', 'Service providers such as our database host, and later our payment, email and delivery partners.'],
    ['✉', 'Your rights', 'Ask to see, correct or delete your data, or unsubscribe at any time.'],
    ['☼', 'Storage on your device', 'Your browser keeps your bag, saved pieces and sign-in so the shop works smoothly.'] ] },
  terms: { title: 'Terms', intro: 'The ground rules for shopping with us.', draft: true, sections: [
    ['✦', 'Using the store', 'Give accurate details and keep your password private.'],
    ['♡', 'Orders', 'An order is confirmed only after payment is verified. We may cancel orders for unavailable items or pricing errors.'],
    ['₦', 'Prices', 'Prices are in Nigerian Naira. Delivery is shown separately on your order.'],
    ['✿', 'Product details', 'Colours may look slightly different on different screens.'],
    ['✉', 'Law', 'These terms are governed by the laws of [Nigeria].'] ] },
  care: { title: 'Jewelry care', intro: 'Keep your favourites shining for longer.', sections: [
    ['☼', 'Last on, first off', 'Apply perfume, lotion and hairspray before your jewelry.'],
    ['☂', 'Keep it dry', 'Take pieces off before swimming, showering or exercise.'],
    ['✦', 'Gentle clean', 'Wipe with a soft, dry cloth after wearing. Avoid harsh cleaners.'],
    ['♡', 'Store apart', 'Use a pouch or box so pieces don’t scratch or tangle.'] ] },
}
