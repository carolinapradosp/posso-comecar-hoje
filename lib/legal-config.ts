// lib\legal-config.ts
// Preencha com informações reais da operação. Não use valores de exemplo em produção.
function required(name: string, value: string | undefined): string {
    if (!value?.trim()) {
        throw new Error(`Configure ${name} antes de publicar as páginas legais.`);
    }
    return value.trim();
}

export const LEGAL = {
    controller: required("LEGAL_CONTROLLER", process.env.LEGAL_CONTROLLER),
    email: required("LEGAL_PRIVACY_EMAIL", process.env.LEGAL_PRIVACY_EMAIL),
    // retention: required("LEGAL_RETENTION_NOTICE", process.env.LEGAL_RETENTION_NOTICE),
    // transfers: required("LEGAL_TRANSFERS_NOTICE", process.env.LEGAL_TRANSFERS_NOTICE),
};
