import { DefaultSession } from "next-auth"
import { Role, ClubState } from "@prisma/client"

declare module "next-auth" {
    interface Session {
        user: {
            id: string
            role: Role
            clubId?: string
            clubState?: ClubState
        } & DefaultSession["user"]
    }

    interface User {
        role: Role
        clubId?: string
        club?: {
            state: ClubState
        } | null
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: Role
        clubId?: string
        clubState?: ClubState
    }
}
