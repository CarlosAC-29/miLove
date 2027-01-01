export const recapsPaths = {
  "/recaps": {
    get: {
      tags: ["Recaps"],
      summary: "Videos de cada año, con enlaces temporales",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": {
          description: "Años; los enlaces son null si el año aún no tiene video",
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    year: { type: "integer", example: 2026 },
                    videoUrl: { type: "string", nullable: true },
                    coverUrl: { type: "string", nullable: true },
                  },
                  required: ["year", "videoUrl", "coverUrl"],
                },
              },
            },
          },
        },
        "401": {
          description: "No autenticado",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
      },
    },
  },
} as const;
