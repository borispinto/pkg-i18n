# -*- coding: utf-8 -*-
# SPDX-FileCopyrightText: 2026 ASISNET Computación, CA <proyectos@asisnet.net>
# SPDX-FileCopyrightText: 2026 Boris Pinto <borispinto@gmail.com>
# SPDX-License-Identifier: MIT
# Autor: Boris Pinto <borispinto@gmail.com>
# Contacto Institucional: ASISNET Computación, CA <proyectos@asisnet.net>
# File: i18n/ui/strings.py

"""Cadenas de texto canónicas planas y registro de soporte t18n para la interfaz gráfica de i18n."""

from typing import Dict
from i18n.engine import get_i18n_instance

DEFAULT_UI_TRANSLATIONS: Dict[str, str] = {
    "i18n_ui.btn_accept": "Aceptar",
    "i18n_ui.btn_browse": "Examinar...",
    "i18n_ui.btn_cancel": "Cancelar",
    "i18n_ui.chk_online_translation": "Activar traducción en línea",
    "i18n_ui.chk_overwrite": "Sobrescribir traducciones existentes",
    "i18n_ui.dialog_title": "Generador de Diccionarios",
    "i18n_ui.engine_opt_auto": "Auto",
    "i18n_ui.engine_opt_none": "Ninguno (Solo copiar)",
    "i18n_ui.engine_opt_offline": "Sin Internet (Argos)",
    "i18n_ui.engine_opt_online": "Con Internet (Google)",
    "i18n_ui.err_base_file_not_found": "El archivo JSON base no existe o no es accesible:\n{file_path}",
    "i18n_ui.err_empty_target_dir": "Debe especificar un directorio destino válido.",
    "i18n_ui.err_invalid_base_json": "El archivo base no contiene un JSON válido:\n{error}",
    "i18n_ui.err_no_base_memory": "No se suministró un diccionario base en memoria para la aplicación.",
    "i18n_ui.lbl_base_file": "Archivo JSON base de referencia:",
    "i18n_ui.lbl_base_source": "Origen del diccionario base:",
    "i18n_ui.lbl_engine": "Motor de traducción:",
    "i18n_ui.lbl_target_dir": "Directorio destino de idiomas:",
    "i18n_ui.lbl_target_lang": "Nuevo idioma a generar:",
    "i18n_ui.msg_lang_created_fail": "No se pudo generar el archivo de idioma:\n{error}",
    "i18n_ui.msg_lang_created_success": "Archivo de idioma creado correctamente en:\n{file_path}\n\n¡Ya puedes seleccionarlo o integrarlo en tu aplicación!",
    "i18n_ui.msg_starting_translation": "Iniciando traducción...",
    "i18n_ui.msg_status_analyzing_keys": "Analizando textos y claves a traducir...",
    "i18n_ui.msg_status_checking": "Verificando entorno y conexión...",
    "i18n_ui.msg_status_completed": "Completado",
    "i18n_ui.msg_status_downloading_package": "Descargando paquete de idioma ({pair})...",
    "i18n_ui.msg_status_installing_package": "Instalando paquete de idioma...",
    "i18n_ui.msg_status_loading_model": "Cargando modelo de traducción...",
    "i18n_ui.msg_status_saving_file": "Guardando archivo de idioma...",
    "i18n_ui.msg_status_updating_packages": "Actualizando índice de paquetes de traducción...",
    "i18n_ui.msg_translating_progress": "Traduciendo {engine} ({current}/{total}): {preview}",
    "i18n_ui.source_file": "Archivo JSON base",
    "i18n_ui.source_memory": "Diccionario en memoria (código)",
    "i18n_ui.title_error": "Error",
    "i18n_ui.title_success": "Éxito",
}


def ensure_ui_translations() -> None:
    """Registra las traducciones por defecto planas de la interfaz gráfica en la instancia global de i18n."""
    get_i18n_instance().register_defaults(DEFAULT_UI_TRANSLATIONS)


def get_ui_default_dict(language_name: str = "Español") -> Dict[str, str]:
    """Retorna el diccionario base canónico plano de la interfaz gráfica de pkg-i18n."""
    return {
        "_language_name": language_name,
        **DEFAULT_UI_TRANSLATIONS,
    }
