/**
 * MEXTY Block - Vanilla JavaScript Federation Module Loader
 * Allows loading federation modules into DOM elements using CSS selectors
 */

(function(global) {
  'use strict';

  // Default API host for this page. Host pages should still call
  // mexty.configure({ serverUrl }) with their own API URL (preview.html does);
  // this is only the fallback, and it must name every environment so a page
  // on dev never reads production [81294f].
  function defaultServerUrl() {
    const hostname = window.location.hostname;
    if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) return 'http://localhost:3008';
    if (hostname.includes('dev.mexty.ai')) return 'https://dev-api.mexty.ai';
    if (hostname.includes('future.mexty.ai')) return 'https://future-api.mexty.ai';
    return 'https://api.mexty.ai';
  }

  // Configuration
  const config = {
    serverUrl: defaultServerUrl(),
    cacheDuration: 5 * 60 * 1000, // 5 minutes
    enableLogging: true
  };

  // Cache for loaded modules
  const moduleCache = {};
  const loadingPromises = {};
  const mountedCleanupBySelector = {};
  // Number of the latest loadBlock() call per selector: only that call mounts.
  const mountSeqBySelector = {};

  /**
   * Unmount what the last loadBlock() put on this selector. A block's mount()
   * may return a cleanup function or, as the Mexty block template does, an API
   * object { updateProps, unmount, getProps }. Leaving that object's React root
   * alive while a new root mounts on the same element makes the old root keep
   * rendering into nodes it no longer owns: "removeChild" NotFoundErrors that
   * tear the preview down.
   */
  function cleanupSelector(selector) {
    const previous = mountedCleanupBySelector[selector];
    delete mountedCleanupBySelector[selector];
    if (!previous) return;
    try {
      if (typeof previous === 'function') {
        previous();
      } else if (typeof previous.unmount === 'function') {
        previous.unmount();
      }
    } catch (cleanupErr) {
      warn('Previous cleanup failed for selector:', selector, cleanupErr);
    }
  }

  // Loaders for loading indicator
  const loaders = [
    '/loaders/Make_a_loader_202511271431_dygua.mp4',
    '/loaders/Make_a_loader_202511271431_nj3ox.mp4',
    '/loaders/Make_a_loader_202511271431_9mj72.mp4',
    '/loaders/Make_a_loader_202511271430_mn1vd.mp4',
    '/loaders/Make_a_loader_202511271430_56cqm.mp4',
    '/loaders/Make_a_loader_202511271430_l1m7k.mp4',
    '/loaders/The_m_turns_202511271452_06scr.mp4',
    '/loaders/The_m_turns_202511271452_52sx3.mp4',
    '/loaders/The_m_turns_202511271452_i39j2.mp4',
    '/loaders/The_m_turns_202511271451_x0h6l.mp4',
    '/loaders/The_m_turns_202511271451_6r3lo.mp4',
    '/loaders/The_m_turns_202511271451_d45dz.mp4',
    '/loaders/The_m_turns_202511271451_u80z7.mp4',
    '/loaders/The_m_turns_202511271449_7lhoi.mp4',
    '/loaders/The_m_turns_202511271449_54qu8.mp4',
    '/loaders/The_m_turns_202511271448_w4rrk.mp4',
    '/loaders/The_m_turns_202511271448_dst3f.mp4',
    '/loaders/The_m_turns_202511271448_00z2k.mp4',
    '/loaders/The_m_turns_202511271447_jg9mf.mp4',
    '/loaders/The_m_turns_202511271447_dd4nt.mp4',
    '/loaders/The_m_turns_202511271444_5x2z9.mp4',
    '/loaders/The_m_turns_202511271444_0ey5g.mp4',
    '/loaders/The_m_turns_202511271441_pw4p8.mp4',
    '/loaders/The_m_turns_202511271441_w5pso.mp4'
  ];

  // Utility functions
  function log(...args) {
    if (config.enableLogging) {
    }
  }

  function warn(...args) {
    if (config.enableLogging) {
      console.warn('[MEXTY]', ...args);
    }
  }

  function error(...args) {
    if (config.enableLogging) {
      console.error('[MEXTY]', ...args);
    }
  }

  // HTTP request helper
  // A credentialed call answered 401 is an expired session: renew it once on
  // the same API and replay, as preview.html does (VLN06; WP2 [34f08a]: the
  // signed bundle URL of a paid block is asked for again mid-session).
  function request(url, withCredentials) {
    return requestOnce(url, withCredentials).catch(function(err) {
      if (!withCredentials || err.status !== 401) throw err;
      const apiRoot = url.indexOf('/api/') >= 0 ? url.slice(0, url.indexOf('/api/')) : config.serverUrl;
      return fetch(apiRoot + '/api/auth/refresh', { method: 'POST', credentials: 'include', cache: 'no-store' })
        .then(function(r) { return r.ok; }, function() { return false; })
        .then(function(renewed) {
          if (!renewed) throw err;
          return requestOnce(url, withCredentials);
        });
    });
  }

  function requestOnce(url, withCredentials) {
    return new Promise(function(resolve, reject) {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      if (withCredentials) xhr.withCredentials = true;
      xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = JSON.parse(xhr.responseText);
              resolve(data);
            } catch (e) {
              reject(new Error('Failed to parse JSON response'));
            }
          } else {
            const httpError = new Error('HTTP ' + xhr.status + ': ' + xhr.statusText);
            httpError.status = xhr.status;
            reject(httpError);
          }
        }
      };
      xhr.onerror = function() {
        reject(new Error('Network error'));
      };
      xhr.send();
    });
  }

  // Load script dynamically
  function loadScript(url) {
    log('📜 Loading script:', url);
    return new Promise(function(resolve, reject) {
      // Check if script is already loaded
      const existingScript = document.querySelector('script[src="' + url + '"]');
      if (existingScript) {
        log('♻️ Script already loaded:', url);
        resolve();
        return;
      }

      log('🆕 Creating new script element for:', url);
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      
      script.onload = function() {
        log('✅ Script loaded successfully:', url);
        resolve();
      };
      script.onerror = function(event) {
        error('❌ Script failed to load:', url, event);
        reject(new Error('Failed to load script: ' + url));
      };
      
      log('➕ Appending script to document head:', url);
      document.head.appendChild(script);
    });
  }

  // Extract federation module from global scope
  function extractModule(blockId) {
    // Try different possible module names
    const possibleNames = [
      blockId,
      blockId.replace(/[^a-zA-Z0-9]/g, ''),
      'block' + blockId.replace(/[^a-zA-Z0-9]/g, ''),
      'threescene' // default name from webpack template
    ];

    log('🔍 Trying federation container names:', possibleNames);

    for (let i = 0; i < possibleNames.length; i++) {
      const name = possibleNames[i];
      const container = global[name];
      if (container && container.get) {
        log('✅ Found federation container:', name);
        
        try {
          return container.get('./Block').then(function(factory) {
            const module = factory();
            
            // Validate that the module has a mount function
            const mountFunction = module.mount || (module.default && module.default.mount);
            if (typeof mountFunction === 'function') {
              return module;
            } else {
              warn('⚠️ Module', name, 'does not export a mount function');
              return null;
            }
          });
        } catch (err) {
          warn('⚠️ Failed to get module from container', name + ':', err);
        }
      }
    }

    // Show what's actually available for debugging
    const federationLike = Object.keys(global).filter(function(key) {
      const obj = global[key];
      return obj && typeof obj === 'object' && 'get' in obj;
    });
    log('🔍 Available federation containers:', federationLike);

    return Promise.reject(new Error('Federation container not found for block ' + blockId + '. Tried: ' + possibleNames.join(', ')));
  }

  // Get block metadata from server
  function getBlockMetadata(blockId) {
    log('🔄 Fetching metadata for block:', blockId, 'from', config.serverUrl);
    const url = config.serverUrl + '/api/blocks/' + blockId;
    log('📡 Making request to:', url);
    
    return request(url, true).then(function(data) {
      log('✅ Block metadata received:', data);
      return data;
    }).catch(function(err) {
      error('❌ Failed to fetch block metadata for', blockId + ':', err);
      error('❌ Request URL:', url);
      throw new Error('Failed to fetch block metadata: ' + err.message);
    });
  }

  // Load federation module
  function loadModule(blockId, metadataOverride) {
    log('🔄 loadModule called for block:', blockId);
    
    // Return cached module if available and not too old
    const cached = moduleCache[blockId];
    if (cached && Date.now() - cached.loadedAt < config.cacheDuration) {
      log('💾 Returning cached module for block:', blockId);
      return Promise.resolve(cached.component);
    } else if (cached) {
      log('⏰ Cached module expired for block:', blockId, ', reloading');
    } else {
      log('🆕 No cached module found for block:', blockId);
    }

    // Return existing loading promise if already loading
    if (loadingPromises[blockId]) {
      log('⏳ Already loading block:', blockId, ', returning existing promise');
      return loadingPromises[blockId];
    }

    log('🚀 Starting fresh load for block:', blockId);
    
    // Start loading process
    loadingPromises[blockId] = loadModuleInternal(blockId, metadataOverride).then(function(module) {
      log('✅ loadModule completed for block:', blockId);
      return module;
    }).catch(function(err) {
      error('❌ loadModule failed for block:', blockId + ':', err);
      throw err;
    }).finally(function() {
      log('🧹 Cleaning up loading promise for block:', blockId);
      delete loadingPromises[blockId];
    });
    
    return loadingPromises[blockId];
  }

  /**
   * The URL to load a block's bundle from [34f08a] (WP2). A paid block comes
   * without its federationUrl (`bundleUrlRequired`): ask the server for a
   * signed, short-lived one, sending the session and the course / share link
   * this page plays the block in. Free blocks keep their own URL.
   *
   * A host page can pass the endpoint itself (`metadata.bundleUrlEndpoint`,
   * query included) when it knows its API better than `config.serverUrl`.
   */
  function resolveBundleUrl(blockId, metadata) {
    if (!metadata.bundleUrlRequired) {
      return Promise.resolve(metadata.federationUrl);
    }
    let url = metadata.bundleUrlEndpoint;
    if (!url) {
      const page = new URLSearchParams(global.location ? global.location.search : '');
      const query = [];
      ['courseId', 'shareToken'].forEach(function(name) {
        const value = page.get(name);
        if (value) query.push(name + '=' + encodeURIComponent(value));
      });
      url = config.serverUrl + '/api/blocks/' + blockId + '/bundle-url' + (query.length ? '?' + query.join('&') : '');
    }
    log('🔐 Fetching a signed bundle URL:', url);
    return request(url, true).then(function(data) {
      if (data && data.url) return data.url;
      // A demo [34f142]: the page asked for it (`metadata.demo`), and the
      // server opened the bundle to the demo token; the page stops it.
      if (metadata.demo && data && data.demo && data.demo.url) return data.demo.url;
      const err = new Error('This activity has to be purchased before it can be played.');
      err.code = 'LICENCE_REQUIRED';
      throw err;
    });
  }

  // Internal module loading logic
  function loadModuleInternal(blockId, metadataOverride) {
    const metadataPromise = metadataOverride
      ? Promise.resolve(metadataOverride)
      : getBlockMetadata(blockId);

    return metadataPromise.then(function(metadata) {
      if (!metadata.federationUrl && !metadata.bundleUrlRequired) {
        throw new Error('Block ' + blockId + ' does not have a federation URL');
      }

      if (metadata.buildStatus !== 'success') {
        throw new Error('Block ' + blockId + ' build status is ' + metadata.buildStatus);
      }

      function loadFrom(bundleUrl) {
        // Use federation URL as-is if it's already a complete URL, otherwise prefix with server URL
        const federationUrl = bundleUrl.indexOf('http') === 0
          ? bundleUrl
          : config.serverUrl + bundleUrl;

        log('🔄 Loading federation module:', federationUrl);

        // Load the federation script, then find the federation container
        return loadScript(federationUrl).then(function() {
          return extractModule(blockId);
        });
      }

      // A signed URL lives ~10 minutes: if it has expired by the time the
      // bundle or its chunks load, ask for a fresh one once and retry.
      return resolveBundleUrl(blockId, metadata).then(function(bundleUrl) {
        return loadFrom(bundleUrl).catch(function(err) {
          if (!metadata.bundleUrlRequired) throw err;
          warn('🔁 Signed bundle failed to load, refreshing its URL:', err);
          return resolveBundleUrl(blockId, metadata).then(loadFrom);
        });
      }).then(function(module) {
        // Cache the loaded module
        moduleCache[blockId] = {
          component: module,
          loadedAt: Date.now(),
          federationUrl: metadata.federationUrl
        };

        log('✅ Successfully loaded federation module:', blockId);
        return module;
      });
    });
  }

  // Create loading indicator
  function createLoadingIndicator(blockId) {
    const randomIndex = Math.floor(Math.random() * loaders.length);
    const selectedLoader = loaders[randomIndex];
    
    const loading = document.createElement('div');
    // Use Tailwind classes to match preview.html style
    loading.className = "min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center";
    
    loading.innerHTML = `
        <div class="flex flex-col items-center justify-center">
            <div class="relative w-84 h-84 mb-4 overflow-hidden">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    class="w-full h-[calc(100%+2px)] object-cover rounded-full"
                >
                    <source src="${selectedLoader}" type="video/mp4" />
                </video>
            </div>
            <p class="text-slate-900 hidden mt-6 text-3xl !font-['Rubik'] font-bold animate-pulse">
                Loading block ${blockId}...
            </p>
        </div>
    `;
    return loading;
  }

  // Create error indicator
  function createErrorIndicator(blockId, error) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = 'padding: 1rem; border: 1px solid #fee; border-radius: 4px; background-color: #fef2f2; color: #dc2626;';
    errorDiv.innerHTML = 
      '<div style="font-weight: bold; margin-bottom: 0.5rem;">❌ Failed to load block</div>' +
      '<div style="font-size: 0.875rem;">Block ID: ' + blockId + '</div>' +
      '<div style="font-size: 0.875rem; margin-top: 0.25rem;">Error: ' + error.message + '</div>';
    return errorDiv;
  }

  // Main API object
  const mexty = {
    /**
     * Configure the mexty block loader
     * @param {Object} options - Configuration options
     * @param {string} options.serverUrl - Server URL for API calls
     * @param {number} options.cacheDuration - Cache duration in milliseconds
     * @param {boolean} options.enableLogging - Enable/disable logging
     */
    configure: function(options) {
      if (options.serverUrl) {
        config.serverUrl = options.serverUrl;
      }
      if (options.cacheDuration) {
        config.cacheDuration = options.cacheDuration;
      }
      if (options.enableLogging !== undefined) {
        config.enableLogging = options.enableLogging;
      }
      log('🔧 MEXTY configured:', config);
    },

    /**
     * Load a block into a DOM element specified by CSS selector
     * @param {string} blockId - The ID of the block to load
     * @param {string} selector - CSS selector for the target element
     * @param {Object} props - Props to pass to the block (optional)
     * @param {Object} options - Additional options (optional)
     * @param {Function} options.onLoad - Callback when block loads successfully
     * @param {Function} options.onError - Callback when block fails to load
     * @returns {Promise} Promise that resolves when block is loaded
     */
    loadBlock: function(blockId, selector, props, options) {
      if (!blockId) {
        throw new Error('Block ID is required');
      }
      if (!selector) {
        throw new Error('CSS selector is required');
      }

      props = props || {};
      options = options || {};

      // Find the target element
      const element = document.querySelector(selector);
      if (!element) {
        throw new Error('Element not found for selector: ' + selector);
      }

      log('🚀 Loading block', blockId, 'into', selector);

      const showLoadingIndicator = options.showLoadingIndicator !== false;

      // Calls overlap (a live props update arrives while the first load is
      // still fetching the bundle): only the latest one may mount, so an older
      // call resolving last never puts older props back on screen.
      const seq = (mountSeqBySelector[selector] || 0) + 1;
      mountSeqBySelector[selector] = seq;
      function superseded() {
        return mountSeqBySelector[selector] !== seq;
      }

      // Show loading indicator unless explicitly disabled
      if (showLoadingIndicator) {
        cleanupSelector(selector);
        const loadingIndicator = createLoadingIndicator(blockId);
        element.innerHTML = '';
        element.appendChild(loadingIndicator);
      }

      // Load the module and mount it
      return loadModule(blockId, options.metadata).then(function(module) {
        if (superseded()) {
          log('⏭️ A later loadBlock call replaces this one:', blockId);
          return undefined;
        }

        // Get the mount function
        const mountFunction = module.mount || (module.default && module.default.mount);
        if (!mountFunction || typeof mountFunction !== 'function') {
          throw new Error('Block ' + blockId + ' does not export a mount function');
        }

        // Unmount the previous instance on this selector before reusing its element
        cleanupSelector(selector);

        // Clear loading indicator/current content and mount the block
        element.innerHTML = '';
        
        try {
          log('🔧 Mounting block:', blockId, 'with props:', props);
          const cleanup = mountFunction(element, props);
          mountedCleanupBySelector[selector] = cleanup || null;
          log('✅ Block mounted successfully:', blockId);
          
          if (options.onLoad) {
            options.onLoad();
          }

          // Return cleanup function if provided
          return cleanup;
        } catch (err) {
          error('❌ Failed to mount block', blockId + ':', err);
          throw err;
        }
      }).catch(function(err) {
        // A later call owns the element now: do not cover it with this error.
        if (superseded()) {
          warn('Superseded load of block', blockId, 'failed:', err);
          return undefined;
        }
        error('❌ Failed to load block', blockId + ':', err);
        
        // Show error indicator
        const errorIndicator = createErrorIndicator(blockId, err);
        element.innerHTML = '';
        element.appendChild(errorIndicator);
        
        if (options.onError) {
          options.onError(err);
        }
        
        throw err;
      });
    },

    /**
     * Clear cache for a specific block or all blocks
     * @param {string} blockId - Block ID to clear cache for (optional)
     */
    clearCache: function(blockId) {
      if (blockId) {
        delete moduleCache[blockId];
        log('🧹 Cleared cache for block:', blockId);
      } else {
        Object.keys(moduleCache).forEach(function(key) {
          delete moduleCache[key];
        });
        log('🧹 Cleared all cache');
      }
    },

    /**
     * Get cache info for debugging
     * @returns {Object} Cache information
     */
    getCacheInfo: function() {
      return Object.assign({}, moduleCache);
    },

    /**
     * Get current configuration
     * @returns {Object} Current configuration
     */
    getConfig: function() {
      return Object.assign({}, config);
    }
  };

  // Expose mexty globally
  if (typeof module !== 'undefined' && module.exports) {
    // Node.js/CommonJS
    module.exports = mexty;
  } else if (typeof define === 'function' && define.amd) {
    // AMD
    define(function() { return mexty; });
  } else {
    // Browser global
    global.mexty = mexty;
  }

})(typeof window !== 'undefined' ? window : this); 