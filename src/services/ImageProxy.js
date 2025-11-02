// src/services/ImageProxy.js
import axios from 'axios'

export const ImageProxy = {
  async getImageFromDrive(driveUrl) {
    try {
      const response = await axios.get(driveUrl, {
        responseType: 'blob',
      })

      // Converte o blob para URL local
      const blob = response.data
      return URL.createObjectURL(blob)
    } catch (error) {
      console.error('Erro ao buscar imagem:', error)
      throw error
    }
  },
}
