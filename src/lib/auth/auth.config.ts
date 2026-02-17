import type { NextAuthConfig } from "next-auth"

export const authConfig = {
    pages: {
        signIn: "/login",
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user
            const user = auth?.user

            const isAuthPage = nextUrl.pathname.startsWith("/login")
            const isDashboard = nextUrl.pathname.startsWith("/dashboard")
            const isAdminPanel = nextUrl.pathname.startsWith("/admin")

            // Cast to string to avoid enum issues in Edge runtime
            const userRole = user?.role as unknown as string
            const clubState = user?.clubState as unknown as string

            if (isAuthPage) {
                if (isLoggedIn) {
                    if (userRole === "FLOWAP_ADMIN") return Response.redirect(new URL("/admin", nextUrl))
                    return Response.redirect(new URL("/dashboard", nextUrl))
                }
                return true
            }

            if (isDashboard || isAdminPanel) {
                if (!isLoggedIn) return false

                // Role based access control
                if (isAdminPanel && userRole !== "FLOWAP_ADMIN") {
                    return Response.redirect(new URL("/dashboard", nextUrl))
                }
                if (isDashboard && userRole === "FLOWAP_ADMIN") {
                    return Response.redirect(new URL("/admin", nextUrl))
                }

                // Club State check (for non-admins)
                if (userRole !== "FLOWAP_ADMIN") {
                    if (clubState === "SUSPENDED" && !nextUrl.pathname.startsWith("/suspended")) {
                        return Response.redirect(new URL("/suspended", nextUrl))
                    }
                    if (clubState !== "SUSPENDED" && nextUrl.pathname.startsWith("/suspended")) {
                        return Response.redirect(new URL("/dashboard", nextUrl))
                    }
                }

                return true
            }

            if (nextUrl.pathname === "/") {
                if (isLoggedIn) {
                    if (userRole === "FLOWAP_ADMIN") return Response.redirect(new URL("/admin", nextUrl))
                    return Response.redirect(new URL("/dashboard", nextUrl))
                }
            }

            return true
        },
        async session({ session, token }) {
            if (token.sub && session.user) {
                session.user.id = token.sub
                session.user.role = token.role as any
                session.user.clubId = token.clubId as string | undefined
                session.user.clubState = token.clubState as any
            }
            return session
        },
        async jwt({ token, user }) {
            if (user) {
                token.sub = user.id
                token.role = user.role
                token.clubId = user.clubId
                token.clubState = user.club?.state
            }
            return token
        }
    },
    providers: [], // Providers added in auth.ts
} satisfies NextAuthConfig
