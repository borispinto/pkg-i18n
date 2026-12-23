// -*- coding: utf-8 -*-
// SPDX-FileCopyrightText: 2026 ASISNET Computación, CA <proyectos@asisnet.net>
// SPDX-FileCopyrightText: 2026 Boris Pinto <borispinto@gmail.com>
// SPDX-License-Identifier: MIT
// Autor: Boris Pinto <borispinto@gmail.com>
// Contacto Institucional: ASISNET Computación, CA <proyectos@asisnet.net>
// File: i18n_frontend/i18n_index.js (pkg-i18n JavaScript / React Client)

import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';

/**
 * Aplana un diccionario jerárquico a notación por puntos en O(N).
 * Si el diccionario suministrado ya es plano (todos los valores son primitivos),
 * lo retorna de inmediato sin reprocesamiento O(1).
 * Soporta secciones de valores comunes '_default' y 'default', pre-indexando sus claves
 * en la raíz para permitir búsquedas directas O(1) (ej: t18n('btn_save', 'Guardar')).
 */
export function flattenDictionary(dict, parentKey = '', sep = '.') {
    if (!dict || typeof dict !== 'object') {
        return {};
    }

    // Optimización: Si ya es un mapa plano sin claves anidadas, evitar recursión
    if (!parentKey) {
        let isAlreadyFlat = true;
        for (const v of Object.values(dict)) {
            if (v && typeof v === 'object' && !Array.isArray(v)) {
                isAlreadyFlat = false;
                break;
            }
        }
        if (isAlreadyFlat) {
            return { ...dict };
        }
    }

    const items = {};
    for (const [k, v] of Object.entries(dict)) {
        // Ignorar metadatos con guion bajo excepto _default
        if (k.startsWith('_') && !parentKey && k !== '_default') {
            continue;
        }

        const newKey = parentKey ? `${parentKey}${sep}${k}` : k;

        if (v && typeof v === 'object' && !Array.isArray(v)) {
            const nested = flattenDictionary(v, newKey, sep);
            Object.assign(items, nested);
        } else {
            const valStr = v !== null && v !== undefined ? String(v) : '';
            items[newKey] = valStr;

            // Pre-indexación directa de valores comunes en la sección '_default' o 'default'
            if (parentKey === '_default' || parentKey === 'default') {
                items[k] = valStr;
            } else if (parentKey.startsWith(`_default${sep}`) || parentKey.startsWith(`default${sep}`)) {
                const prefixLength = parentKey.startsWith(`_default${sep}`) ? `_default${sep}`.length : `default${sep}`.length;
                const subKey = newKey.slice(prefixLength);
                items[subKey] = valStr;
            }
        }
    }
    return items;
}

/**
 * Sustitución segura y determinista de parámetros {var} en la cadena de texto.
 */
export function formatString(text, params = {}) {
    if (!text || typeof text !== 'string') {
        return text || '';
    }
    if (!params || typeof params !== 'object' || Object.keys(params).length === 0) {
        return text;
    }
    return text.replace(/{([a-zA-Z0-9_]+)}/g, (match, key) => {
        return Object.prototype.hasOwnProperty.call(params, key) && params[key] !== undefined && params[key] !== null
            ? String(params[key])
            : match;
    });
}

/**
 * Normaliza la estructura de elementos de idiomas disponibles para la UI.
 */
function normalizeLanguagesList(langs) {
    if (!Array.isArray(langs)) return [];
    return langs.map(l => ({
        code: l.code,
        name: l.name || l.label || l.code,
        label: l.label || l.name || l.code
    }));
}

/**
 * Motor central de internacionalización para JavaScript.
 */
export class I18nEngine {
    constructor(baseDictionary = {}) {
        this.baseDictionary = flattenDictionary(baseDictionary);
        this.activeDictionary = { ...this.baseDictionary };
        this.currentLanguage = 'es';
    }

    setBaseDictionary(dict) {
        this.baseDictionary = flattenDictionary(dict);
        this.activeDictionary = { ...this.baseDictionary };
    }

    hasKey(key) {
        return Object.prototype.hasOwnProperty.call(this.activeDictionary, key);
    }

    t18n(key, fallbackText = '', params = {}) {
        if (!key) return '';

        const effectiveFallback = fallbackText !== undefined && fallbackText !== null && fallbackText !== ''
            ? fallbackText
            : key;

        if (Object.prototype.hasOwnProperty.call(this.activeDictionary, key)) {
            const rawText = this.activeDictionary[key];
            return formatString(rawText, params);
        }

        return formatString(effectiveFallback, params);
    }
}

// Instancia global por defecto para uso fuera de React
const defaultEngine = new I18nEngine();

export const setBaseDictionary = (dict) => defaultEngine.setBaseDictionary(dict);

export const t18n = (key, fallbackText = '', params = {}) => defaultEngine.t18n(key, fallbackText, params);

// ---------------------------------------------------------------------------
// Adaptador React
// ---------------------------------------------------------------------------

const I18nContext = createContext(null);

export const I18nProvider = ({
    children,
    baseDictionary = {},
    language = 'es',
    overrideLanguage,
    overrideDictionary,
    resolveUrl,
    languagesUrl,
    clientLanguages = [{ code: 'es', name: 'Español', label: 'Español' }]
}) => {
    const [currentLanguage, setCurrentLanguage] = useState(overrideLanguage || language || 'es');
    const [resolvedDictionary, setResolvedDictionary] = useState(null);
    const [supportedLanguages, setSupportedLanguages] = useState(() => normalizeLanguagesList(clientLanguages));

    // Diccionario base aplanado de arranque síncrono (Capa 0 en O(1))
    const baseFlattened = useMemo(() => {
        defaultEngine.setBaseDictionary(baseDictionary);
        return flattenDictionary(baseDictionary);
    }, [baseDictionary]);

    // Diccionario activo: si ya se resolvió por API se usa ese, sino el base plano
    const activeDictionary = useMemo(() => {
        if (resolvedDictionary) {
            return resolvedDictionary;
        }
        return baseFlattened;
    }, [resolvedDictionary, baseFlattened]);

    // Consulta de idiomas disponibles en servidor (fusión local + servidor)
    useEffect(() => {
        if (!languagesUrl || typeof fetch === 'undefined') return;

        let isMounted = true;
        fetch(languagesUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ client_languages: clientLanguages })
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (isMounted && data && data.status === 'success' && Array.isArray(data.languages)) {
                    setSupportedLanguages(normalizeLanguagesList(data.languages));
                }
            })
            .catch(() => {
                // Silencioso: tolerancia ante desconexión o entorno sin servidor
            });

        return () => { isMounted = false; };
    }, [languagesUrl]);

    // Resolución bajo demanda del catálogo (en montaje o cambio de idioma)
    useEffect(() => {
        if (!resolveUrl || typeof fetch === 'undefined') return;

        let isMounted = true;
        let override = null;
        if (typeof overrideDictionary === 'function') {
            override = overrideDictionary(currentLanguage);
        } else if (overrideDictionary && typeof overrideDictionary === 'object') {
            override = overrideDictionary[currentLanguage] || overrideDictionary;
        }

        fetch(resolveUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lang: currentLanguage,
                base_dict: baseDictionary,
                override_dict: override
            })
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (isMounted && data && data.status === 'success' && data.dictionary) {
                    setResolvedDictionary(data.dictionary);
                    defaultEngine.activeDictionary = data.dictionary;
                }
            })
            .catch(() => {
                // Silencioso: retiene baseDictionary local si falla la red
            });

        return () => { isMounted = false; };
    }, [resolveUrl, currentLanguage, baseDictionary, overrideDictionary]);

    const translate = useCallback((key, fallbackText = '', params = {}) => {
        if (!key) return '';

        const effectiveFallback = fallbackText !== undefined && fallbackText !== null && fallbackText !== ''
            ? fallbackText
            : key;

        if (Object.prototype.hasOwnProperty.call(activeDictionary, key)) {
            return formatString(activeDictionary[key], params);
        }

        return formatString(effectiveFallback, params);
    }, [activeDictionary]);

    const contextValue = useMemo(() => ({
        t18n: translate,
        language: currentLanguage,
        setLanguage: setCurrentLanguage,
        changeLanguage: setCurrentLanguage,
        supportedLanguages
    }), [translate, currentLanguage, supportedLanguages]);

    return React.createElement(
        I18nContext.Provider,
        { value: contextValue },
        children
    );
};

export const useI18n = () => {
    const context = useContext(I18nContext);
    if (!context) {
        // Fallback robusto fuera del provider (ej: tests aislados)
        return {
            t18n: (key, fallbackText = '', params = {}) => defaultEngine.t18n(key, fallbackText, params),
            language: 'es',
            setLanguage: () => {},
            changeLanguage: () => {},
            supportedLanguages: [{ code: 'es', label: 'Español', name: 'Español' }]
        };
    }
    return context;
};

export default {
    I18nEngine,
    flattenDictionary,
    formatString,
    setBaseDictionary,
    t18n,
    I18nProvider,
    useI18n
};
