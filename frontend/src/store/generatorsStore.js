import { create } from "zustand"
import { generatorsAPI } from "../services/api"

export const useGeneratorsStore = create((set, get) => ({
  generators: [],
  loading: false,
  error: null,
  lastUpdated: null,

  fetchOverview: async () => {
    set({ loading: true, error: null })
    try {
      const res = await generatorsAPI.getOverview()
      set({ generators: res.data, loading: false, lastUpdated: new Date() })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  updateLiveReading: (generatorId, data) => {
    set((state) => ({
      generators: state.generators.map((g) =>
        g.generator_id === generatorId
          ? { ...g, latest: data.data, ...data.prediction && {
              risk_class: data.prediction.risk_class,
              risk_probability: data.prediction.risk_probability,
            }}
          : g
      ),
    }))
  },

  getGeneratorById: (id) => get().generators.find((g) => g.generator_id === id),

  stats: () => {
    const gens = get().generators
    return {
      total: gens.length,
      safe: gens.filter((g) => g.risk_class === 0).length,
      warning: gens.filter((g) => g.risk_class === 1).length,
      danger: gens.filter((g) => g.risk_class === 2).length,
    }
  },
}))
