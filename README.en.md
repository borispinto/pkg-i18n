# 🌐 pkg-i18n

[🇪🇸 Español](README.md) | [🇺🇸 English](README.en.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![Python Version](https://img.shields.io/badge/python-3.8%2B-brightgreen.svg)](https://www.python.org/) [![Architecture: 7-Layer Cascade](https://img.shields.io/badge/architecture-7--layer%20cascade-orange.svg)](#%EF%B8%8F-7-layer-cascade-loading-architecture--contingency) [![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-zero%20mandatory-brightgreen.svg)](#-installation)

This package provides a complete, centralized, extensible, high-performance **internationalization (i18n) and localization (l10n)** solution with zero mandatory runtime dependencies for any Python project (desktop applications such as PyQt/CustomTkinter, CLI tools, scripts, or web servers).

**pkg-i18n** is the core internationalization (i18n) and localization (l10n) infrastructure used by the **Asisnet** application suite.

--------------------------------------------------------------------------------

#### 📋 Table of Contents

1. [🎯 Why pkg-i18n? (Purpose & Intent)](#-why-pkg-i18n-purpose--intent)
2. [🚀 Key Capabilities & Features](#-key-capabilities--features)
3. [📦 Installation](#-installation)
4. [🏗️ 7-Layer Cascade Loading Architecture + Contingency](#%EF%B8%8F-7-layer-cascade-loading-architecture--contingency)
5. [📁 Project Structure & JSON File Format](#-project-structure--json-file-format)
6. [🛠️ Developer Quick Start Guide](#%EF%B8%8F-developer-quick-start-guide)
   - [Block I: Base Fallback in Code (Layer 0 — Pre-Production)](#block-i-base-fallback-in-code-layer-0--pre-production)
     - [1. Registering the Base Dictionary in Code (Layer 0)](#1-registering-the-base-dictionary-in-code-layer-0)
     - [2. Configuring and Resolving Language Paths](#2-configuring-and-resolving-language-paths)
   - [Block II: Production Operations (Runtime)](#block-ii-production-operations-runtime)
     - [3. Initialization and Basic Usage (`t18n`)](#3-initialization-and-basic-usage-t18n)
     - [4. Web Concurrency, ContextVar & Per-Request Isolation (FastAPI, Uvicorn, Flask, Threads)](#4-web-concurrency-contextvar--per-request-isolation-fastapi-uvicorn-flask-threads)
     - [5. Real-Time Change Subscription (Observer Pattern)](#5-real-time-change-subscription-observer-pattern)
     - [6. Managing and Listing Available Languages](#6-managing-and-listing-available-languages)
   - [Block III: Development Tools & Utilities](#block-iii-development-tools--utilities)
     - [7. AST + Regex Syntax Extractor (`extract_base_language`)](#7-ast--regex-syntax-extractor-extract_base_language)
     - [8. Automatic Synchronization & Translation (`prepare_new_language`)](#8-automatic-synchronization--translation-prepare_new_language)
     - [9. Graphical Interface: Dictionary Generator (`--ui`)](#9-graphical-interface-dictionary-generator---ui)
     - [10. Exporting the Active Dictionary (`export_active_dictionary`)](#10-exporting-the-active-dictionary-export_active_dictionary)
     - [11. PyInstaller Packaging Support](#11-pyinstaller-packaging-support)
7. [🌐 Interoperability with Other Languages](#-interoperability-with-other-languages)
8. [👥 Contact & Support](#-contact--support)
9. [📄 License](#-license)

--------------------------------------------------------------------------------

#### 🎯 Why pkg-i18n? (Purpose & Intent)
In enterprise and mission-critical software development, managing multilingual text often becomes a **repetitive, disorganized, and error-prone task**:
*   **Scattered hardcoded strings**: Strings embedded directly inside UI code or business logic that hinder audits, regional adaptations, and language switching.
*   **Heavy and rigid dependencies**: Traditional tools that require compiling binary catalogs (`.mo`, `.po`) or tie projects to complex dependencies incompatible with lightweight or embedded environments.
*   **Runtime inconsistencies and crashes**: Lack of deterministic fallback nets when keys are missing in outdated catalogs, causing unhandled errors in front of end users.
*   **Corruption during automatic translation**: Loss of dynamic variables (`{user}`), HTML tags, or URLs when plain text is sent to external translation engines.
*   **Cross-platform isolation**: Difficulty sharing a single terminology catalog between modern Python applications and established enterprise systems in other languages (such as .NET / VB.NET).

**pkg-i18n was built to permanently eliminate these problems**, providing a **turnkey, modular, resilient, and high-performance solution**:
1.  **Single-line resolution (`t18n`)**: Immediate lookup over flat dictionaries using simple or dot-notated keys with a transparent contingency fallback net.
2.  **Multi-Layer Cascade Loading (7 Layers + Contingency)**: Allows overriding from base in-code dictionaries through packaged catalogs up to user-editable external files per branch or end user, backed by a contingency net guaranteeing zero production interruptions.
3.  **Minimal Production Footprint ($O(1)$)**: Ultra-low memory consumption with `__slots__ = True`, flat-from-origin format with zero recursion, immediate $O(1)$ dispatch, on-demand loading (*lazy loading* via PEP 562), and zero mandatory external dependencies (100% Python standard library).
4.  **Async & Multi-Threaded Concurrency Safety**: Full per-HTTP-request, background-task, or thread language isolation via `ContextVar` (`use_language`), enabling APIs and microservices (FastAPI, Uvicorn, Flask, Celery) to serve multiple users in different languages simultaneously with an in-memory multi-language cache and zero race conditions.
5.  **Smart Assisted Translation with Safe Masking**: Automated catalog generation protecting variables, line breaks, and HTML syntax against hallucinations or external alterations.
6.  **Open & Interoperable Ecosystem**: Standard JSON format ready to be consumed by both Python and enterprise .NET / VB.NET solutions.

--------------------------------------------------------------------------------

#### 🚀 Key Capabilities & Features
*   **Minimal & Autonomous Production Footprint**: Operates with a minimal footprint consuming exclusively the Python standard library (`json`, `string`, `logging`, `pathlib`, `contextvars`, `threading`). When importing (`import i18n` or `from i18n import t18n`), only the core engine (`i18n.engine`) is loaded with optimized memory (`__slots__ = True`), guaranteeing zero overhead and zero mandatory third-party dependencies at runtime.
*   **Concurrency Safety & Context Isolation (`ContextVar`)**: Native support for asynchronous web servers and concurrent architectures (FastAPI, Starlette, Uvicorn, Flask, Celery, ThreadPoolExecutor). Isolates the active language per HTTP request or coroutine without mutating global application state via `use_language()` and `set_context_language()`.
*   **In-Memory Multi-Language Cache ($O(1)$), Preloading (`preload_languages`) & Targeted Lookups (`lang`)**: Retains resolved dictionaries per language in memory (`_loaded_languages`) with optional startup RAM preloading (`preload_languages()`), eliminating redundant disk reads. Also supports direct $O(1)$ lookups in a specific language via the `lang` parameter in `t18n("key", lang="en")` without altering the global active language.
*   **Modular Section Registration (`register_section_defaults`)**: Granular registration of flat in-code fallbacks (Layer 0) per decoupled section or module, automatically prefixing each key as `section.key`.
*   **Built-in Graphical Interface: Dictionary Generator (`i18n --ui`)**: Modern, intuitive visual environment (CustomTkinter) with manual online-connectivity toggle (`Enable Online Translation`), cumulative progress bar, and granular real-time status updates to create, clone, and synchronize dictionaries using online engines (Google Translate —requires an Internet connection—) and local offline engines (Argos Translate with `languages/argos` and offline local cloning).
*   **Ultra-Fast Hierarchical Cascade Resolution (7 Layers)**: Resolves dictionaries in memory by combining values registered in code (Layer 0), packaged base files (`es.json`), regional variants (`pt-BR.json`), and customizable external layers.
*   **Runtime Contingency Net**: If a key is not found in any catalog layer, `t18n(key, default_text)` formats and returns the provided fallback text, guaranteeing uninterrupted operation.
*   **Canonical Flat-from-Origin Format & Fail-Fast Validation**: All dictionaries (in-code Layer 0 and `.json` files) follow a strictly flat schema (`"key": "value"`) with simple keys (e.g. `"btn_open"`) or dot-notated keys (e.g. `"module1.sec1.key"`), sorted alphabetically and validated *fail-fast* (`NestedDictionaryError`), enabling direct $O(1)$ resolution.
*   **Safe Dynamic Parameter Formatting**: Variable injection using standard syntax (`"Welcome, {user}"`) with tolerant partial substitution that preserves missing placeholders while logging a warning.
*   **Observer Pattern for User Interfaces**: Reactive subscription via `i18n.subscribe(callback)` (lazy initialization with zero cost when no subscribers exist) to refresh windows and views in real time when switching languages without restarting the application.
*   **AST + Regex Syntax Extractor (`extract_base_language`)**: Scans your project's source code to automatically catalog keys and generate the flat base dictionary and line-level audit file (`es_source.json`).
*   **Automatic Translator with Anti-Hallucination Masking (`prepare_new_language`)**: Masks variables (`{user}`), HTML tags, line breaks, and URLs with safe tokens before invoking external translators (Google Translate, Argos Translate with English pivot support in `languages/argos`, neutral cloning `none`, or `mock`), restoring them intact in the target text.
*   **Native PyInstaller Executable Support**: Automatic detection of frozen environments (`sys._MEIPASS`) to locate packaged resources without additional configuration.
*   **Interoperability with .NET & VB.NET Ecosystems**: Open architecture to share catalogs and translate enterprise software across multiple languages.

--------------------------------------------------------------------------------

#### 📦 Installation
##### 1. Direct Installation from GitHub (Recommended)
Install into your virtual environment using `pip`:
```powershell
pip install git+https://github.com/borispinto/pkg-i18n.git

```
Or declare it in your `requirements.txt` file:
```text
pkg-i18n @ git+https://github.com/borispinto/pkg-i18n.git

```
Or in your `pyproject.toml` file:
```toml
[project]
dependencies = [
    "pkg-i18n>=1.0.0",
]

```

--------------------------------------------------------------------------------

##### 2. Installation from Local Source Code
Standard clone and install:
```powershell
git clone https://github.com/borispinto/pkg-i18n.git
cd pkg-i18n
pip install .

```
Or in editable mode for development:
```powershell
pip install -e .

```
>[!NOTE] **Profile & Dependency Separation**:
>* **Production / Runtime Consumption (`t18n`)**: Operates with a **minimal footprint and zero loaded external dependencies** (requires only Python 3.8+ and its standard library; auxiliary tools and the graphical interface are imported strictly on demand via PEP 562).
>* **Graphical Interface (`--ui`) & Automatic Translation (Development / Tooling)**:
>   * To launch the graphical interface (`i18n --ui`): `pip install customtkinter pillow`
>   * For online assisted translation with **Google Translate** (requires an active Internet connection): `pip install deep-translator`
>   * For **100% offline** assisted translation with **Argos Translate** (optional, requires no Internet once models are available): `pip install argostranslate` or `pip install "pkg-i18n[argos]"`

--------------------------------------------------------------------------------

#### 🏗️ 7-Layer Cascade Loading Architecture + Contingency
`I18nManager` resolves translations by evaluating 7 layers in ascending hierarchical order (each higher layer overrides lower ones when defining the same key):
| Layer | Source | Description |
| ------ | ------ | ------ |
| **0** | Python Code | Flat base dictionary in code, loaded via `register_defaults()` or `register_section_defaults()` |
| **1** | Internal `es.json` | Default base language packaged with the application |
| **2** | External `es.json` | User-editable base file in the external directory |
| **3** | Internal `{lang_base}.json` | Requested base language (e.g. `pt.json`) |
| **4** | External `{lang_base}.json` | External user base language file (e.g. `pt.json`) |
| **5** | Internal `{lang_regional}.json` | Requested regional language (e.g. `pt-BR.json`) |
| **6** | External `{lang_regional}.json` | External user regional language file (e.g. `pt-BR.json`) |
| 🟡 **Contingency** | In-code `t18n('key', 'text')` | Final runtime safety net: detects catalog inconsistencies and guarantees operational continuity |


--------------------------------------------------------------------------------

#### 📁 Project Structure & JSON File Format
##### Recommended structure in your consumer project
```text
my_project/
├── pyproject.toml / requirements.txt   # Declares dependency on pkg-i18n
├── src/
│   ├── app.py                          # Your application code
│   └── ...
└── resources/
    └── languages/                      # Canonical path for language files
        ├── es.json                     # Base language
        ├── en.json                     # English language
        ├── pt.json                     # Secondary language
        └── pt-BR.json                  # Regional variants

```
>[!NOTE] The `i18n` engine automatically detects the `resources/languages` folder in your project root, in the current working directory (CWD), or packaged inside PyInstaller executables.

##### Language JSON File Format
According to the engine's canonical contract, all language `.json` files use a **strictly flat-from-origin format** (`"key": "value"`), with no nested objects or sub-dictionaries. If any nested structure is detected, the engine stops loading *fail-fast* by raising `NestedDictionaryError`.

**Root keys prefixed with `_`** are treated as metadata and excluded from runtime translation lookups:
*  `_language_name`: Reserved key always placed in the first position to display the readable language name in UI selectors.

Immediately after `_language_name`, all translatable keys (simple or grouped via dot notation) live directly at the root level sorted alphabetically:
```json
{
    "_language_name": "Español",
    "app_title": "Mi Aplicación Python",
    "btn_open": "Abrir",
    "btn_save": "Guardar",
    "modulo1.sec1.campo_usuario": "Nombre de usuario",
    "modulo1.sec1.valor_clave": "Valor en Sección 1",
    "msg_welcome": "Bienvenido, {user}"
}

```

--------------------------------------------------------------------------------

#### 🛠️ Developer Quick Start Guide

This guide organizes **pkg-i18n** capabilities in their natural logical sequence:
1. **Block I: Base Fallback in Code (Layer 0 — Pre-Production)**: Ensures full resilience, startup autonomy, and provides the in-memory foundation for generating new dictionaries.
2. **Block II: Production Operations (Runtime)**: Covers daily text consumption, variable formatting, web concurrency, and UI reactivity.
3. **Block III: Development Tools & Utilities**: Automates string extraction, assisted translation, graphical tools, and packaging.

--------------------------------------------------------------------------------

### Block I: Base Fallback in Code (Layer 0 — Pre-Production)

##### 1. Registering the Base Dictionary in Code (Layer 0)
###### Why is it necessary and strongly recommended before production?
**Layer 0** is the foundation of **pkg-i18n**'s contingency architecture. Registering the base dictionary directly in source code via `register_defaults()` or `register_section_defaults()` provides critical deterministic advantages:
*   **Full Autonomy & Resilience**: If external `.json` files are not deployed, are accidentally deleted by end users, or hit disk read-permission issues, the application keeps running with 100% of its base texts readable and functional, ensuring zero broken screens or empty labels.
*   **Zero Startup I/O Latency**: General and critical UI strings reside directly in memory from initialization, with no disk reads or JSON parsing overhead.
*   **In-Memory Foundation for Creating New Dictionaries**: The registered dictionary serves as the in-memory `default_dict` feeding both the synchronization pipeline (`prepare_new_language`) and the visual interface (`i18n --ui`), allowing you to generate, clone, and translate new languages without depending on an existing `.json` file on disk.
*   **Canonical Pre-Release Practice**: Before freezing executables with PyInstaller or releasing to production, it is recommended to run the extractor (`extract_base_language`) and freeze the consolidated keys in code as Layer 0.

```python
from i18n import register_defaults, register_section_defaults

# 1. Full global registration of the flat base catalog (Layer 0):
register_defaults({
    "_language_name": "Español",
    "app_title": "Mi Aplicación Python",
    "btn_accept": "Aceptar",
    "btn_close": "Cerrar",
    "btn_continue": "Continuar",
    "modulo1.clave_1": "Texto de la clave 1 del modulo1.",
    "modulo1.clave_2": "Texto de la clave 2 del modulo1."
})

# 2. Granular registration per decoupled module (automatically prefixes 'auth.<key>'):
register_section_defaults("auth", {
    "btn_submit": "Enviar credenciales",
    "login": "Iniciar Sesión",
    "logout": "Cerrar Sesión"
})
```

--------------------------------------------------------------------------------

##### 2. Configuring and Resolving Language Paths
`pkg-i18n` lets you query and customize internal (packaged base resources) and external (user-editable files) language directory paths:

```python
from i18n import get_i18n_instance, resolve_languages_directory

# Resolve the active canonical path (CWD, package resources, or PyInstaller sys._MEIPASS):
path = resolve_languages_directory()

# Customize internal and external language directories:
i18n = get_i18n_instance()
i18n.set_internal_languages_dir("resources/languages")
i18n.set_external_languages_dir("external/languages")
```

--------------------------------------------------------------------------------

### Block II: Production Operations (Runtime)

##### 3. Initialization and Basic Usage (t18n)
You can call the canonical `t18n()` function from any module or function in your project with immediate $O(1)$ resolution:

```python
from i18n import t18n

# 1. Direct simple keys in the flat dictionary (direct O(1) resolution):
btn_text = t18n("btn_open", "Abrir")
save_text = t18n("btn_save", "Guardar")

# 2. Module/section-grouped keys using dot notation:
sec_title = t18n("modulo1.sec1.valor_clave", "Valor por Defecto")

# 3. Safe dynamic variable injection:
message = t18n("msg_welcome", "Bienvenida, {user}", user="Dayana")

# 4. Controlling fallback markers (<Default Text>) for missing keys:
# By default, a missing key returns '<Default Text>' to alert the developer.
# To suppress '< >' markers and obtain clean text:
clean_text = t18n("msg_welcome", "Bienvenida, {user}", user="Dayana", suppress_markers=True)

# 5. Direct lookup in a specific language (without altering context or global language):
# Resolves 'btn_open' from en.json ('Open'); if missing, returns the base text 'Abrir':
text_en = t18n("btn_open", "Abrir", lang="en")
```

>[!NOTE] **Direct Access & Key Verification**:
>`I18nManager` supports dictionary-style access to check key presence or retrieve raw values:
>```python
>from i18n import get_i18n_instance
>i18n = get_i18n_instance()
>
># Existence check (O(1), supports optional lang="en"):
>if "btn_open" in i18n:           # or i18n.has_key("btn_open") / i18n.has_key("btn_open", lang="en")
>    print(i18n["btn_open"])      # Bracket access (raises KeyError if missing)
>    print(i18n.get("btn_open"))  # Safe access without formatting
>```
>**Production Recommendation**: Always prefer the canonical `t18n()` function because, unlike direct access, it provides tolerant formatting with partial substitution for missing variables, 7-layer contingency evaluation, `ContextVar` support, and controlled suppression of debug markers.

--------------------------------------------------------------------------------

##### 4. Web Concurrency, ContextVar & Per-Request Isolation (FastAPI, Uvicorn, Flask, Threads)
###### What is it for?
In web architectures, REST APIs, microservices, and asynchronous workers (FastAPI, Starlette, Uvicorn, Flask, Celery, ThreadPoolExecutor), a single process handles multiple concurrent requests in parallel for users with different language preferences. Mutating the global application language (`set_language(...)`) would affect every concurrent user, causing *race conditions* and serving text in the wrong language.

`pkg-i18n` provides a native solution based on **context variables (`contextvars.ContextVar`)**, ensuring every async coroutine or execution thread keeps its own active language strictly isolated, with zero collisions or memory leaks.

###### How to use it

1. **Context Manager `use_language` (Scoped Blocks)**:
   Temporarily isolates a language inside any task, thread, or code block:
   ```python
   from i18n import t18n, use_language

   # use_language("en") resolves 'btn_open' from en.json ('Open'):
   with use_language("en"):
       print(t18n("btn_open", "Abrir"))
   ```

2. **HTTP Middlewares for Web Servers (FastAPI / Starlette / Uvicorn)**:
   Detects the preferred language on each HTTP request (for instance, from the `Accept-Language` header or query parameters) and binds it to the coroutine's context:
   ```python
   from fastapi import FastAPI, Request
   from i18n import set_context_language, reset_context_language, t18n

   app = FastAPI()

   @app.middleware("http")
   async def i18n_middleware(request: Request, call_next):
       # Extract the base language code (e.g. 'en', 'es', 'pt')
       lang_header = request.headers.get("accept-language", "es")
       lang_code = lang_header.split(",")[0].split("-")[0].strip()

       # Bind the language to the current task's ContextVar
       token = set_context_language(lang_code)
       try:
           response = await call_next(request)
           return response
       finally:
           # Cleanly reset the context when the request completes
           reset_context_language(token)

   @app.get("/welcome")
   async def welcome(name: str = "User"):
       # Automatically resolves in the language assigned to the current request:
       return {"message": t18n("msg_welcome", "Bienvenido, {user}", user=name)}
   ```

3. **Thread Isolation (`ThreadPoolExecutor`)**:
   ```python
   from concurrent.futures import ThreadPoolExecutor
   from i18n import t18n, use_language

   def english_task():
       # use_language("en") resolves 'btn_open' from en.json ('Open')
       with use_language("en"):
           return t18n("btn_open", "Abrir")

   def spanish_task():
       # use_language("es") resolves 'btn_open' from es.json ('Abrir')
       with use_language("es"):
           return t18n("btn_open", "Abrir")

   with ThreadPoolExecutor(max_workers=2) as executor:
       fut_en = executor.submit(english_task)
       fut_es = executor.submit(spanish_task)
       print(f"Result EN: {fut_en.result()} | ES: {fut_es.result()}")
   ```

>[!TIP] **Recommendation for the AST Syntax Extractor (`extract_base_language`)**:
>In `t18n(key, default_text)` calls, consistently use the fallback text of the base language (e.g. `"Abrir"`), even inside `use_language("en")` blocks or when passing `lang="en"`. The `pkg-i18n` engine resolves the target language translation from the corresponding in-memory catalog; keeping the same base fallback text across the codebase prevents discrepancies and ensures the extractor generates a clean, unified, and deterministic base catalog (`es.json`).

4. **Deterministic Resolution Hierarchy ($O(1)$)**:
   When calling `t18n(key, ...)` or `has_key(key, ...)`, resolution runs in constant $O(1)$ time evaluating sources in strict precedence order:
   1. **Explicit `lang` parameter**: If `t18n(..., lang="fr")` is passed, queries that language's catalog directly.
   2. **Active Context (`ContextVar`)**: If a language is bound via `use_language()` or `set_context_language()`, resolves in that catalog.
   3. **Global Active Language (`self.active_dictionary`)**: The language configured with `set_language(...)` (ideal for desktop and CLI applications).
   4. **Contingency Net**: If the key does not exist in any catalog, returns the formatted `default_text`.

5. **In-Memory Multi-Language Cache ($O(1)$), `preload_languages()` & `clear_cache()`**:
   - `_loaded_languages`: `I18nManager` retains every 7-layer resolved dictionary in memory. Once compiled, all subsequent lookups resolve directly in $O(1)$ without touching disk.
   - In web servers, you can preload all available languages (or a specific list) into RAM at startup using `preload_languages()`, guaranteeing zero disk reads during concurrent requests.
   - If `.json` files are modified on disk at runtime, purge the in-memory store with `clear_cache()` to force an immediate reload:
     ```python
     from i18n import preload_languages, clear_cache

     # Preload all available languages into RAM at server startup
     preload_languages()

     # Clear the in-memory cache of preloaded dictionaries
     clear_cache()
     ```

--------------------------------------------------------------------------------

##### 5. Real-Time Change Subscription (Observer Pattern)
For GUI applications (CustomTkinter, PyQt, PySide, Tkinter, wxPython), you can subscribe callbacks to automatically refresh the interface whenever the user switches languages:
```python
from i18n import get_i18n_instance, t18n

i18n = get_i18n_instance()

def on_language_changed(new_lang_code: str):
    print(f"Language changed to: {new_lang_code}")
    # Refresh graphical interface labels
    lbl_title.configure(text=t18n("app_title", "Mi Aplicación"))
    btn_open.configure(text=t18n("btn_open", "Abrir"))

# Subscribe callback
i18n.subscribe(on_language_changed)

# When switching language, `on_language_changed` executes automatically:
i18n.set_language("pt-BR")

```

--------------------------------------------------------------------------------

##### 6. Managing and Listing Available Languages
To populate dropdowns or language selectors in the UI:
```python
from i18n import get_i18n_instance

i18n = get_i18n_instance()

# Get list of dicts: [{'code': 'es', 'name': 'Español'}, ...]
languages_list = i18n.get_available_languages()

# Get name-to-code mapping for dropdowns: {'Español': 'es', 'Português (Brasil)': 'pt-BR'}
languages_dict = i18n.get_available_languages(by_name=True)

```

--------------------------------------------------------------------------------

### Block III: Development Tools & Utilities

##### 7. AST + Regex Syntax Extractor (extract_base_language)
Scans your project's source code for `t18n()` calls and generates or updates `es.json` in flat, alphabetically sorted format (with `_language_name` in first position). If `output_dir` is omitted, it defaults to `resources/languages` relative to `origin_dir`:
```python
from i18n import extract_base_language

result = extract_base_language(
    origin_dir="src",                      # Source folder or file to scan
    output_dir=None,                       # Optional (default: src/resources/languages)
    file_extensions=[".py", ".html"],      # File extensions to scan
    recursive=True,                        # Scan subdirectories
    function_names=["t18n"],               # Function names to detect
    language_name="Español",
    target_filename="es.json",
    show_source=True                       # Generates standard es.json AND es_source.json
)

print(result)
# {
#   'status': 'success',
#   'target_file': '.../resources/languages/es.json',
#   'source_file': '.../resources/languages/es_source.json',
#   'total_extracted': 15,
#   ...
# }
```
>[!TIP] **Dual generation with `show_source=True`**:
>1. `es.json` (Production): Contains clean production strings (`"btn_open": "Abrir"`).
>2. `es_source.json` (Audit / Development): Contains the value and the source mapping by file and line numbers:
>```json
>"btn_open": {
>    "valor": "Abrir",
>    "source": {
>        "src/gui/main_window.py": [50, 520],
>        "src/gui/second_window.py": [3, 8, 25]
>    }
>}
>```

--------------------------------------------------------------------------------

##### 8. Automatic Synchronization & Translation (prepare_new_language)
Creates or synchronizes flat JSON files for additional languages (e.g. `en.json`, `pt.json`, `fr.json`) through a single deterministic pipeline. The base dictionary source is strictly exclusive: a JSON file on disk (`base_file`), an in-memory flat dictionary (`default_dict`), or—if both are omitted (`None`)—the Layer 0 defaults registered via `register_defaults`. If `target_dir` is not specified, it is resolved automatically via `resolve_languages_directory()`. It also supports `overwrite`, `progress_callback`, and `status_callback` for real-time granular tracking:
```python
from i18n import prepare_new_language

# Example 1: Automatic translation from a base JSON file (Google Translate requires deep-translator & internet)
result = prepare_new_language(
    target_code="fr",
    target_name="Français",
    base_code="es",
    base_file="resources/languages/es.json",  # Source from JSON file on disk
    target_dir=None,                          # Optional (defaults to resources/languages)
    auto_translate=True,                      # Automatically translate missing strings
    engine="auto",                            # Options: 'auto', 'google', 'argos', 'none', 'mock'
    overwrite=False                           # Preserves existing translations in target
)

# Example 2: Generate a base template without external translation from in-memory Layer 0 (offline cloning)
result_offline = prepare_new_language(
    target_code="en",
    target_name="English",
    default_dict=None,                        # None automatically uses registered Layer 0 defaults
    auto_translate=False,
    engine="none"
)
```

--------------------------------------------------------------------------------

##### 9. Graphical Interface: Dictionary Generator (`--ui`)
`pkg-i18n` includes an interactive, assisted graphical interface for creating, cloning, and synchronizing language dictionaries without manually editing JSON files.

![Dictionary Generator](README.IMG/GeneradorDiccionarios.jpg)

###### Interface Features:
*   **Dynamic Base Source Selector**: Switch between the in-memory dictionary registered in code (`default_dict`) or interactively browse for an existing base JSON file on disk.
*   **Standardized Target Language Selection**: Built-in catalog of languages with standardized codes and readable names.
*   **Manual Connectivity & Overwrite Controls**: Includes **"Enable Online Translation"** (unchecked by default to avoid automatic network checks without explicit user consent) and **"Overwrite existing translations"**.
*   **Cumulative Progress & Granular Real-Time Status**: Continuous progress bar and per-phase status notifications (environment check, local model download/installation when applicable, key analysis, batch translation, and JSON file saving).
*   **Multi-Engine & Connectivity Support**:
    *   **Google Translate (`google` / `auto`)**: High-accuracy neural translation. **Requires an active Internet connection** and enabling online translation.
    *   **Argos Translate (`argos`)**: CTranslate2-based neural inference with local models managed autonomously in `languages/argos`, including English pivot translation for pairs without a direct package. **100% offline** (requires no Internet once language packages are downloaded).
    *   **Structured Cloning (`none`)**: Duplicates the base catalog preserving original texts for later manual translation or review. **100% offline** with zero external dependencies.
*   **Visual Harmony & Themes**: Built on CustomTkinter, automatically adapting to light/dark appearance modes and custom themes.

###### Launching from the Command Line (CLI):
```powershell
# Launch the interface in standalone mode
i18n --ui

# Launch specifying destination directory, base file, theme, and appearance mode
i18n --ui --target-dir resources/languages --base resources/languages/es.json --theme blue --appearance dark

# Check the installed version
i18n --version

# Run as a Python module
python -m i18n --ui
```

###### Programmatic Invocation from Python Code:
Can be embedded directly into desktop applications (PyQt, CustomTkinter, Tkinter, etc.) as a subordinate `modal` window or launched as an independent standalone window:

```python
from i18n import launch_new_language_dialog

# Launch as a standalone main window or embedded modal dialog
dialog = launch_new_language_dialog(
    parent=None,                                       # None for standalone window, or parent root / toplevel
    target_dir="resources/languages",                  # Folder where the new language will be saved
    base_code="es",                                    # Reference base language code
    base_file="resources/languages/es.json",           # Optional path to base JSON file on disk
    default_dict=my_in_code_dictionary,                # In-memory base dictionary (Layer 0 in code)
    icon_path="assets/icon.ico",                       # Window icon
    theme="blue",                                      # CustomTkinter color theme ('blue', 'green', etc.)
    appearance_mode="dark",                            # Appearance mode ('dark', 'light', 'system')
    font_family="Segoe UI",                            # General font family
    font_size=11,                                      # Base font size (scales proportionally)
    fonts=None,                                        # Granular per-role font dictionary
    colors=None,                                       # Granular UI color palette overrides
    on_success=lambda path: print(f"Created: {path}"), # Callback invoked after file creation
    on_error=lambda err: print(f"Error: {err}")        # Callback invoked on exceptions
)
```

###### Comprehensive Parameter Reference (`launch_new_language_dialog`):

| Parameter | Type | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `parent` | `Optional[Any]` | `None` | Parent window (`Tk`, `CTk`, or `CTkToplevel`). If `None`, instantiates as an independent main window (`CTk`) with its own event loop (`mainloop`). If provided, runs as a subordinate modal centered over the parent (`transient` / `grab_set`). |
| `target_dir` | `Optional[str]` | `None` | Destination directory for `.json` dictionaries. If omitted, resolved automatically via `resolve_languages_directory()`. |
| `base_code` | `Optional[str]` | `None` | Reference base language code (e.g. `"es"`). Defaults to the base language configured in the global `i18n` instance. |
| `base_file` | `Optional[str]` | `None` | Path to an existing base language `.json` file. If provided, selects the "JSON file base" option by default. |
| `default_dict` | `Optional[Dict[str, Any]]` | `None` | In-memory base dictionary (Layer 0 in code). If provided, enables the "Dictionary in memory (code)" option, allowing translation directly without an existing file on disk. |
| `icon_path` | `Optional[str]` | `None` | Path to the icon file (`.ico`) for the window title bar. |
| `theme` | `Optional[str]` | `None` | CustomTkinter color theme (e.g. `"blue"`, `"dark-blue"`, `"green"`, or path to a custom theme `.json` file). |
| `appearance_mode` | `Optional[str]` | `None` | Appearance mode: `"dark"`, `"light"`, or `"system"`. If omitted, inherits the host application's active mode. |
| `font_family` | `Optional[str]` | `None` | Font family for interface text (e.g. `"Segoe UI"`, `"Roboto"`, `"Arial"`). If omitted, adopts the active theme's typography without forcing fixed values. |
| `font_size` | `Optional[int]` | `None` | Base font size in points (defaults to `11` if omitted). Scales titles, labels, fields, and buttons harmoniously. |
| `fonts` | `Optional[Dict[str, Any]]` | `None` | Granular per-role font customization dictionary (`"title"`, `"label"`, `"body"`, `"entry"`, `"button"`, `"status"`), accepting `CTkFont` instances or `(family, size, weight)` tuples. |
| `colors` | `Optional[Dict[str, Any]]` | `None` | Specific color overrides for the visual palette (`"text_primary"`, `"text_muted"`, `"btn_accept_fg"`, `"btn_cancel_fg"`, `"btn_browse_fg"`, `"progressbar_fg"`). |
| `on_success` | `Optional[Callable[[str], None]]` | `None` | Callback invoked upon successfully generating the new language file, receiving the absolute path of the generated file (`file_path`). Useful for refreshing language selectors or opening the file explorer automatically. |
| `on_error` | `Optional[Callable[[Exception], None]]` | `None` | Callback invoked if an error or exception occurs during generation or translation. |

--------------------------------------------------------------------------------

##### 10. Exporting the Active Dictionary (export_active_dictionary)
Dumps the consolidated flat dictionary currently in memory (`active_dictionary`) as resolved across all layers to a JSON file:
```python
from i18n import export_active_dictionary, get_i18n_instance

# 1. Export to the default path ('dictionary.json' in the current working directory):
generated_file = export_active_dictionary()

# 2. Export specifying a destination folder:
generated_file = export_active_dictionary("path/to/my_folder/")

# 3. Export specifying an exact file path and name:
generated_file = export_active_dictionary("path/to/my_folder/active_en.json")

# Or directly from the I18nManager instance:
i18n = get_i18n_instance()
i18n.export_active_dictionary("my_dictionary.json")
```

--------------------------------------------------------------------------------

##### 11. PyInstaller Packaging Support
The module automatically detects whether the application is running inside a frozen PyInstaller executable (`sys._MEIPASS`).
When building the executable with PyInstaller, include the canonical language resources folder using `--add-data`:
```bash
pyinstaller --noconfirm --onedir --windowed --add-data "resources/languages;resources/languages" src/main.py

```

--------------------------------------------------------------------------------

#### 🌐 Interoperability with Other Languages
Because **pkg-i18n** manages its linguistic resources in standard JSON files and exposes modular tooling, it is straightforward to interoperate or share translation catalogs with applications built in other languages or platforms (such as .NET, VB.NET, C#, JavaScript, or microservices), either by directly consuming the generated `.json` files or by invoking the extraction and synchronization processes in a decoupled manner.

--------------------------------------------------------------------------------

#### 👥 Contact & Support
This project is developed and maintained by **Boris Pinto**, in collaboration with **Asisnet Computación, CA**.
##### 🛠️ Authorship & Personal Brand
If you would like to collaborate on open-source projects or connect professionally:
*   **Developer:** Boris Pinto
*   **Personal Email:** [borispinto@gmail.com](mailto:borispinto@gmail.com)
*   **GitHub Profile:** [@borispinto](https://github.com/borispinto)
##### 🏢 Enterprise Solutions & Connectivity
Need to adapt this tool to your business, require corporate technical support, or looking for tailored technology infrastructure? At **Asisnet Computación, CA**, we integrate software and hardware to optimize your operations.
*   **Our Services:**
    *   **Administrative Software:** Custom-built systems for managing and controlling your business.
    *   **Networks & Communications:** Design, installation, and technical support for networks, infrastructure, and connectivity.
    *   **Technology Equipment:** Sales, support, and maintenance of IT equipment.
*   **Business Contact:** ([proyectos@asisnet.net](mailto:proyectos@asisnet.net))

--------------------------------------------------------------------------------

#### 📄 License
This project is licensed under the [MIT](LICENSE) License. It is free and open-source software, fully authorized for use, modification, and integration into commercial and enterprise solutions.

Copyright (c) 2026 Boris Pinto. All rights reserved.
