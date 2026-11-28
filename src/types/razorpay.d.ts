export {}

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string
      amount: number
      currency: string
      name: string
      description: string
      order_id: string
      handler: (result: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => void
      modal?: { ondismiss?: () => void }
    }) => { open(): void }
  }
}
