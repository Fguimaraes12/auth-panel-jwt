'use client'

import { api } from '@/services/api'
import type { User } from '@/types/Login'
import { useQuery } from '@tanstack/react-query'

export default function useUser() {
    return useQuery({
        queryKey: ['user'],
        retry: false,
        queryFn: async () => {
            const { data } = await api.get<User>('/api/me')
            return data
        },
    })
}
