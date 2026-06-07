import client from './client'

export const listPaymentMethods = (params) =>
  client.get('/payment-methods/', { params })

export const createPaymentMethod = (data) =>
  client.post('/payment-methods/', data)

export const getPaymentMethod = (id) =>
  client.get(`/payment-methods/${id}/`)

export const updatePaymentMethod = (id, data) =>
  client.patch(`/payment-methods/${id}/`, data)

export const deletePaymentMethod = (id) =>
  client.delete(`/payment-methods/${id}/`)

export const deactivatePaymentMethod = (id) =>
  client.patch(`/payment-methods/${id}/deactivate/`)

export const reactivatePaymentMethod = (id) =>
  client.patch(`/payment-methods/${id}/reactivate/`)
