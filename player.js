function init_vdo(_p, _v, _u, _r) {
  var _t = {};
  var log = _u.log;
  _t.adUnitData = _p;
  _t._u = _u;
  _t.pid = _p.pid;
  _t.tid = _p.tid;
  _t.aDomain = _p.adomain;
  _t.adUnitID = _p.AdUnitID;
  _t.browser = _p.wb;
  _t.os = _p.os;
  _t.device = _p.device;
  _t._p = _p.ps;

  const cfg =
    _t.device === "phone" ? _t._p.config.mobileAdConfig : _t._p.config;

  const vmT = (cfg.vast_mute || "").trim();
  const vuT = (cfg.vastTag || "").trim();

  const isCreative = !vmT && !vuT;

  !isCreative && console.log("player VAST");

  _t.vast0 = isCreative ? _p.vast0 : "";

  const playerLogs = _t._p.aesthetics.playerLogs;
  _t.viewability = 0;

  if (_t._u && typeof _t._u.tevt === "function") {
    var json = {
      event: "pInit",
      id: _t.adUnitID,
      pid: _t.pid,
      value: 1,
    };
    _t._u.tevt(json);
  }

  _t.content_length = 50;
  _t.content_numbers = "2";
  _t.playerSettings = _p.playerSettings;
  _t._r = _r;
  var url = _t._u.W.location.href;
  const data = {
    adUnitID: _p.AdUnitID,
  };

  var width = window.innerWidth;

  function detectAdblock(callback) {
    fetch("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js", {
      method: "HEAD",
      mode: "no-cors",
    })
      .then((response) => {
        callback(response.redirected);
      })
      .catch(() => {
        callback(window.navigator.onLine);
      });
  }

  detectAdblock((isAdblockerDetected) => {
    return;
  });

  let isTabActive = true;

  let isPrerollReq = true;

  if (_t._p.config.dfp1x1 === true) {
    let gptId = _t?._p?.config?.dfp_id;
    if (!gptId) return;

    const isContainer = gptId.endsWith("__container__");
    const iframeId = isContainer ? gptId.replace(/__container__$/, "") : gptId;
    const containerId = isContainer ? gptId : `${gptId}__container__`;

    const iframe = _t._u.D.getElementById(iframeId);
    if (!iframe) return;

    const container =
      _t._u.D.getElementById(containerId) || iframe.parentElement;
    if (!container) return;

    if (_t._r.parentNode !== container) {
      _t._p.removeGptIframe = iframe;
      container.appendChild(_t._r);
    }

    iframe.style.display = "none";
  }

  if (_t.adUnitData.adomain === "test-a-tag.com") {
    const bsrvDiv = document.querySelector('div[id^="prewin"]');
    if (bsrvDiv) {
      const bsrvIframe = bsrvDiv.querySelector("iframe");
      if (bsrvIframe && bsrvIframe.parentNode) {
        bsrvIframe.parentNode.replaceChild(_t._r, bsrvIframe);
      }
    }
  } else if (_t.adUnitData.adomain === "tt.bidsxchange.com") {
    const bsrvDiv = document.querySelector('div[id^="output"]');
    if (bsrvDiv) {
      const bsrvIframe = bsrvDiv.querySelector("iframe");
      if (bsrvIframe && bsrvIframe.parentNode) {
        bsrvIframe.parentNode.replaceChild(_t._r, bsrvIframe);
      }
    }
  }

  const fallbackDomains = [
    "goodreturns.in",
    "filmibeat.com",
    "oneindia.com",
    "boldsky.com",
    "mykhel.com",
    "gizbot.com",
  ];

  const isFallbackDomain = fallbackDomains.some(
    (domain) => _t.aDomain === domain || _t.aDomain.endsWith(`.${domain}`),
  );

  const bxPlayerStylesheet = document.createElement("link");
  bxPlayerStylesheet.rel = "stylesheet";
  bxPlayerStylesheet.href = "https://dev.tapmind.io/player/dev/player.css";
  document.head.appendChild(bxPlayerStylesheet);

  const bxPlayerFontAwesome = document.createElement("link");
  bxPlayerFontAwesome.rel = "stylesheet";
  bxPlayerFontAwesome.href =
    "https://video-hub.bidsxchange.com/assets/vp/font-awesome.min.css";
  document.head.appendChild(bxPlayerFontAwesome);

  bxPlayerStylesheet.onload = function () {
    const script1 = document.createElement("script");
    script1.src = "https://imasdk.googleapis.com/js/sdkloader/ima3.js";
    script1.async = false;
    script1.onload = function () {
      let retryCountP = 0;
      const maxRetriesP = 5;
      const retryIntervalP = 3e3;
      if (!isFallbackDomain) {
        const script2 = document.createElement("script");
        script2.src = "https://dev.tapmind.io/player/dev/tm_player.js";
        script2.async = false;
        script2.onload = tryInitializePlayer;
        document.body.appendChild(script2);
        playerLogs && log("As-script");
      } else {
        fetch("https://vsrv-plyr.tmadsrv.com/tm_player.js", { mode: "cors" })
          .then((res) => {
            if (!res.ok)
              throw new Error(
                "Failed to fetch tm_player.js, status " + res.status,
              );
            return res.text();
          })
          .then((code) => {
            const defineBackup = window.define;
            window.define = undefined;
            const wrapper = new Function(code + "\n//# sourceURL=tm_player.js");
            wrapper();
            playerLogs && log("As-constructor");
            tryInitializePlayer();

            window.define = defineBackup;
          })
          .catch((err) => {
            playerLogs && console.error("Could not load tm_player.js:", err);
          });
      }
      function tryInitializePlayer() {
        playerLogs &&
          console.log("Trying to initialize TapMind player...", retryCountP);
        if (typeof tm_videojs !== "undefined") {
          playerLogs && log("TapMind player initiated...");
          playerLogs &&
            log(
              isCreative
                ? "Using creative VAST tags."
                : "Using player settings VAST tags as fallback.",
            );
          initializeTmPlayer();
        } else if (++retryCountP < maxRetriesP) {
          setTimeout(tryInitializePlayer, retryIntervalP);
        } else {
          playerLogs &&
            log("TapMind player failed to initiate after multiple attempts.");
          if (_t._u?.tevt) {
            _t._u.tevt({
              event: "pLoadErr",
              id: _t.adUnitID,
              pid: _t.pid,
              value: 1,
            });
          }
        }
      }

      let pLoadSent = false;

      function initializeTmPlayer() {
        if (!pLoadSent && _t._u && typeof _t._u.tevt === "function") {
          const json = {
            event: "pLoad",
            id: _t.adUnitID,
            pid: _t.pid,
            value: 1,
          };

          _t._u.tevt(json);
          pLoadSent = true;
        }

        let adsManager;
        let playerCameToView = false;

        let isUserInteractedwithPageOrNot = false;

        let isPlayerClicked = false;
        var originalPosition = null;
        let isPopup = false;
        let isUserWantSound = false;

        let isMobile = false;
        let isMobileAds = false;

        let isSliderOn = false;

        let isUserConsentClicked = false;

        let AreYouCameFistTimeHere = false;

        const isMobileTest = /iPhone|iPad|iPod|Android/i.test(
          navigator.userAgent,
        );

        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
        const isMac =
          /Macintosh/i.test(navigator.userAgent) &&
          !/iPhone|iPad|iPod/i.test(navigator.userAgent);
        const isAndroid = /Android/i.test(navigator.userAgent);

        const isChrome =
          /Chrome|CriOS/i.test(navigator.userAgent) &&
          !/Edg/i.test(navigator.userAgent);
        const isFirefox = /Firefox/i.test(navigator.userAgent);
        const isSafari =
          /Safari/i.test(navigator.userAgent) &&
          !/Chrome|CriOS/i.test(navigator.userAgent);
        const isEdge = /Edg/i.test(navigator.userAgent);
        const isOpera = /OPR|Opera/i.test(navigator.userAgent);
        const isIE = /MSIE|Trident/i.test(navigator.userAgent);

        if (_t.device === "phone" || isMobileTest) {
          isMobile = true;
        }

        if (_t._p.config.mobileSettingsEnabled && _t.device === "phone") {
          isMobileAds = true;
        }
        const autoContinue = _t._p.aesthetics.autoContinue;
        const autoPlay = _t._p.aesthetics.autoplay;
        const loop = _t._p.aesthetics.loopPlaylistContent;
        const playOnView = _t._p.aesthetics.playOnView;
        const muted = !_t._p.aesthetics.muted;
        const volumePlayer =
          _t._p.aesthetics.volumePlayer < 1
            ? _t._p.aesthetics.volumePlayer / 10
            : _t._p.aesthetics.volumePlayer / 100;
        const playerSize = _t._p.aesthetics.playerSize;
        const playerHeight = isMobile
          ? _t._p.aesthetics.mobileSettings.playerHeight
          : _t._p.aesthetics.playerHeight;
        const playerWidth = isMobile
          ? _t._p.aesthetics.mobileSettings.playerWidth
          : _t._p.aesthetics.playerWidth;
        const floatingCloseButton = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingCloseButton
          : _t._p.aesthetics.floatingCloseButton;
        const floatOnStart = isMobile
          ? _t._p.aesthetics.mobileSettings.floatOnStart
          : _t._p.aesthetics.floatOnStart;
        const floatOnViewPlayer = isMobile
          ? _t._p.aesthetics.mobileSettings.floatOnViewPlayer
          : _t._p.aesthetics.floatOnViewPlayer;
        const floatingOnlyOnAd = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingOnlyOnAd
          : _t._p.aesthetics.floatingOnlyOnAd;
        const floatingType = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingType
          : _t._p.aesthetics.floatingType;
        const floatingMarginLeft = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingMarginLeft
          : _t._p.aesthetics.floatingMarginLeft;
        const floatingMarginRight = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingMarginRight
          : _t._p.aesthetics.floatingMarginRight;
        const floatingMarginTop = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingMarginTop
          : _t._p.aesthetics.floatingMarginTop;
        const floatingMarginBottom = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingMarginBottom
          : _t._p.aesthetics.floatingMarginBottom;
        const floatingPlacement = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingPlacement
          : _t._p.aesthetics.floatingPlacement;
        const floatingZindex = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingZindex
          : _t._p.aesthetics.floatingZindex;
        const floatingSize = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingSize
          : _t._p.aesthetics.floatingSize;
        const floatingSizeHeight = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingSizeHeight
          : _t._p.aesthetics.floatingSizeHeight;
        const floatingSizeWidth = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingSizeWidth
          : _t._p.aesthetics.floatingSizeWidth;
        const floatingSizeVH = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingSizeVH
          : _t._p.aesthetics.floatingSizeVH;
        const floatingSizeVW = isMobile
          ? _t._p.aesthetics.mobileSettings.floatingSizeVW
          : _t._p.aesthetics.floatingSizeVW;
        const floatOnView = isMobile
          ? _t._p.aesthetics.mobileSettings.floatOnView
          : _t._p.aesthetics.floatOnView;
        const playerState = isMobile
          ? _t._p.aesthetics.mobileSettings.playerState
          : _t._p.aesthetics.playerState;

        const focTagState = isMobile
          ? _t._p.config.mobileAdConfig.focTagState
          : _t._p.config.focTagState;

        const forceFloatOnAd = isMobile
          ? (_t?._p?.aesthetics?.mobileSettings?.forceFloatOnAd ?? false)
          : (_t?._p?.aesthetics?.forceFloatOnAd ?? false);

        const contentIdentifierState = _t._p.aesthetics.contentIdentifierState;
        const contentIdentifier = _t._p.aesthetics.contentIdentifier;
        const contentPosition = _t._p.aesthetics.contentPosition;
        const attributePosition =
          _t._p?.aesthetics?.attributePos ?? "insertAfter";

        const contentSelector = _t._p.aesthetics.contentSelector;
        const contentIdentifierName = _t._p.aesthetics.contentIdentifierName;
        const contentIdentifierNo = _t._p.aesthetics.contentIdentifierNo;
        const startOnView = _t._p.aesthetics.startOnView;
        const userConsent = _t._p.aesthetics.user_consent;
        const userConsentFreqType = _t._p.aesthetics.user_consent_frequency;
        const userConsentBrowserSessionFreq =
          _t._p.aesthetics.user_consent_browserSession;
        const userConsentBrowserSessionType =
          _t._p.aesthetics.user_consent_browserSessionTimeFrame;
        const fallBackPositionIdentifier =
          _t._p.aesthetics.fallBackPositionIdentifier;
        const continuePlayerOnTabView = _t._p.aesthetics.continuePlayerOnTab;

        const volumePageInteraction =
          _t._p.aesthetics.volumePageInteraction < 1
            ? _t._p.aesthetics.volumePageInteraction / 10
            : _t._p.aesthetics.volumePageInteraction / 100;

        const volumePlayerInteraction =
          _t._p.aesthetics.volumePlayer < 1
            ? _t._p.aesthetics.volumePlayer / 10
            : _t._p.aesthetics.volumePlayer / 100;

        const mainAdvertisingLabel = _t._p.aesthetics.advertisingLabel;
        const floatAdvertiserLabel = isMobile
          ? _t._p.aesthetics.mobileSettings.floatAdvertiserLabel
          : _t._p.aesthetics.floatAdvertiserLabel;
        const continueReqOnPause = _t._p.aesthetics.continueRequestAd;
        const reqAdsOnView = _t._p.aesthetics.requestAdOnView;
        const playAdOnView = _t._p.aesthetics.playAdOnView;
        const clickToPlay = _t._p.aesthetics.clickToPlay;
        const clickToPlayRequestAd = _t._p.aesthetics.clickToPlayRequestAd;
        // const requestOnView = _t._p.aesthetics.requestOnView;
        const clickToPlayRequestAdTime =
          _t._p.aesthetics.clickToPlayRequestAdTime;
        const clickToPlayRequestAdViewport =
          _t._p.aesthetics.clickToPlayRequestAdViewport;
        const floatOnlyBottom = isMobile
          ? _t._p.aesthetics.mobileSettings.floatOnlyBottom
          : _t._p.aesthetics.floatOnlyBottom;
        const closeBtn = _t._p.aesthetics.closeBtn;
        const playerInteraction = _t._p.aesthetics.playerInteraction;

        const preRollAdBreak = isMobile
          ? _t._p.config.mobileAdConfig.preRollAdBreak
          : _t._p.config.preRollAdBreak;

        const preRollState = isMobile
          ? _t._p.config.mobileAdConfig.preRollState
          : _t._p.config.adsState;

        const adsState = isMobile
          ? _t._p.config.mobileAdConfig.adsState
          : _t._p.config.adsState;

        const isPrerollEn =
          adsState === "breakingAds"
            ? preRollAdBreak
            : adsState === "slots"
              ? preRollState
              : false;

        const isHybrid = _t?._p?.config?.playerTypeState === "hybrid";

        const contentStartDelay = isMobile
          ? _t._p.config.mobileAdConfig.contentStartDelay
          : _t._p.config.contentStartDelay;
        const isDesktopAdEnalbed = _t._p.config.desktopSettingsEnabled;
        const isMobileAdSettings = _t._p.config.mobileSettingsEnabled;
        const advertisingLabel = _t._p.aesthetics.advertisingLabel;
        const advertisingLabelText = _t._p.aesthetics.advertisingLabelText;
        const userConsentViewOn =
          _t._p.aesthetics.user_consent_viewOnPercentage;
        const skipButton = _t._p.aesthetics.skipButton;
        const skipTimer = _t._p.aesthetics.skipTimer;
        const pauseOnUnseen = _t._p.aesthetics.pauseOnUnseen;
        let isAdPlaying = false;

        let Rdiv;
        let playerInit;
        if (autoPlay) {
          playerInit = "AutoPlay";
        } else if (clickToPlay) {
          playerInit = "ClickToPlay";
        } else if (clickToPlayRequestAd) {
          playerInit = "Both";
        }

        function findProperEl() {
          let maxWidth = 1500;
          let minTextLength = 150;

          let elementsFixed = Array.from(_t._u.D.getElementsByTagName("p"));
          let stack = [];
          let status = false;

          elementsFixed.forEach((el) => {
            const textLength = el.textContent.length;
            const dim = el.getBoundingClientRect();

            let minWidth = _t.device === "phone" ? 150 : 250;

            if (
              textLength > minTextLength &&
              dim.width >= minWidth &&
              dim.width < maxWidth &&
              dim.height >= 25
            ) {
              stack.push(el);
              status = true;
            }
          });
          return stack;
        }

        if (contentIdentifier === "custom") {
          _t.custom_attributes = contentSelector;
          _t.custom_attributes_value = contentIdentifierName;
          _t.custom_attributes_position = contentIdentifierNo;

          switch (_t.custom_attributes) {
            case "tag":
              {
                let newFilterdEl = findProperEl();
                _t.target = newFilterdEl[_t.custom_attributes_position];
              }
              break;
            case "id":
              {
                _t.target = _t._u.D.getElementById(_t.custom_attributes_value);
              }
              break;
            case "class":
              {
                _t.target = _t._u.D.getElementsByClassName(
                  _t.custom_attributes_value,
                )[_t.custom_attributes_position];
              }
              break;
            case "selector":
              {
                _t.target = _t._u.D.querySelectorAll(
                  _t.custom_attributes_value,
                )[0];
              }
              break;
          }
        }

        const placeHolder = _t._u.D.createElement("div");
        placeHolder.id = "vidsrv_placeholder";
        placeHolder.style.clear = "both";
        placeHolder.classList.add("placeHolder");

        _t.custom_position = contentPosition;

        function insertPlaceholder({ placeholder, target, position, logs }) {
          if (!placeholder || !target) {
            logs &&
              console.warn(
                "[Player] Insert failed: missing placeholder or target",
              );
            return false;
          }

          const parent = target.parentNode;

          try {
            switch (position) {
              case "insertIn":
                if (target.firstElementChild) {
                  target.insertBefore(placeholder, target.firstElementChild);
                } else {
                  target.appendChild(placeholder);
                }
                break;

              case "insertBefore":
                if (!parent) throw new Error("Target parentNode missing");
                parent.insertBefore(placeholder, target);
                break;

              case "insertAfter":
              default:
                if (!parent) throw new Error("Target parentNode missing");
                parent.insertBefore(placeholder, target.nextSibling);
                break;
            }
            return true;
          } catch (e) {
            logs && console.error("[Player] Insert error:", e.message);
            return false;
          }
        }

        function hideDomainIframe(domain) {
          const iframeMap = {
            "telanganatoday.com": "google_ads_iframe_/21724376482/TT_Video_0",
            "www.etnet.com.hk":
              "google_ads_iframe_/1046401/TC_Futures_Bottom_0",
          };

          const iframeId = iframeMap[domain];
          if (!iframeId) return;

          const iframe = document.getElementById(iframeId);
          if (iframe) iframe.style.display = "none";
        }

        if (!contentIdentifierState) {
          _t._r.appendChild(placeHolder);
        } else {
          switch (contentIdentifier) {
            case "custom": {
              let inserted = false;

              try {
                if (!_t.target) {
                  throw new Error("Custom target not available");
                }

                let position = attributePosition || "insertAfter";

                if (isFallbackDomain) {
                  position = "insertIn";
                }

                if (
                  _t.aDomain === "telanganatoday.com" ||
                  _t.aDomain === "www.etnet.com.hk"
                ) {
                  position = "insertIn";
                }

                inserted = insertPlaceholder({
                  placeholder: placeHolder,
                  target: _t.target,
                  position,
                  logs: playerLogs,
                });

                if (inserted) {
                  hideDomainIframe(_t.aDomain);
                }
              } catch (e) {
                playerLogs && console.error(e.message);
              }

              if (!inserted) {
                _t.target = findProperEl();

                if (!_t.target || !_t.target.length) {
                  playerLogs &&
                    console.error(
                      "Fallback failed, unable to find suitable element.",
                    );
                  return;
                }

                switch (fallBackPositionIdentifier) {
                  case "atf":
                    _t.totalP = 0;
                    break;
                  case "midPage":
                    _t.totalP = Math.floor(_t.target.length / 2);
                    break;
                  case "btf":
                    _t.totalP = _t.target.length - 2;
                    break;
                  default:
                    playerLogs && console.error("Invalid fallback position.");
                    return;
                }

                const fallbackTarget = _t.target[_t.totalP];

                if (!fallbackTarget) {
                  playerLogs && console.error("Fallback target not found.");
                  return;
                }

                insertPlaceholder({
                  placeholder: placeHolder,
                  target: fallbackTarget,
                  position: "insertAfter",
                  logs: playerLogs,
                });
              }
              break;
            }

            case "fixed": {
              _t.target = findProperEl();

              if (!_t.target || !_t.target.length) {
                playerLogs && console.error("Fixed target not found.");
                return;
              }

              if (contentPosition === "atf") {
                _t.totalP = 0;
              } else if (contentPosition === "midPage") {
                _t.totalP = Math.floor(_t.target.length / 2);
              } else {
                _t.totalP = _t.target.length - 2;
              }

              const fixedTarget = _t.target[_t.totalP];

              if (!fixedTarget) {
                playerLogs && console.error("Fixed target missing.");
                return;
              }

              insertPlaceholder({
                placeholder: placeHolder,
                target: fixedTarget,
                position: "insertAfter",
                logs: playerLogs,
              });
              break;
            }

            default:
              _t._r.appendChild(placeHolder);
          }
        }

        const newDiv = _t._u.D.createElement("div");
        newDiv.id = "vidsrv_wrapper";

        if (_t._p.aesthetics.qualitySelector) {
          newDiv.classList.add("bx_yes_qs");
        } else {
          newDiv.classList.add("bx_no_qs");
        }

        placeHolder.appendChild(newDiv);
        let userSession = sessionStorage.getItem("bx_user_consent");

        playerCameToView = !floatOnViewPlayer ? true : false;

        let playerMode;
        let videoTitle;
        let placeHolderWidth;

        const placeholderWd = document.getElementById("vidsrv_placeholder");

        if (!placeholderWd) {
          console.warn(
            "[Player] Video player not loaded on page: please check placement targeting.",
          );
        } else {
          placeHolderWidth = placeholderWd.offsetWidth;
        }

        const wrapper = _t._u.D.getElementById("vidsrv_wrapper");
        wrapper.style.display = "flex";
        wrapper.style.minHeight = playerHeight + "px";
        // wrapper.style.flexDirection = "column";
        wrapper.style.justifyContent = "center";

        _t._p.aesthetics.playlistPosition === "outer-left"
          ? (wrapper.style.flexDirection = "row-reverse")
          : "";
        wrapper.style.setProperty("z-index", "11", "important");

        wrapper.style.marginRight = _t._p.aesthetics.marginRight + "px";
        wrapper.style.marginLeft = _t._p.aesthetics.marginLeft + "px";
        wrapper.style.marginTop = _t._p.aesthetics.marginTop + "px";
        wrapper.style.marginBottom = _t._p.aesthetics.marginBottom + "px";

        const videoContainer = _t._u.D.createElement("vidsrv_container");
        videoContainer.id = "bx_video_container";
        videoContainer.style.position = "relative";
        // videoContainer.style.display = "inline-block";
        videoContainer.style.paddingTop = "15px";
        // videoContainer.style.paddingBottom = "15px";
        videoContainer.style.zIndex = "10";
        if (_t._p.aesthetics.playbackRates) {
          videoContainer.classList.add("bx_yes_rs");
        } else {
          videoContainer.classList.add("bx_no_rs");
        }

        if (advertisingLabel && advertisingLabelText) {
          const advertiserLabel = _t._u.D.createElement("div");
          advertiserLabel.id = "bsrv_advertisement_label";
          advertiserLabel.classList.add("bsrv-advertise-label");
          advertiserLabel.innerHTML =
            " - " + _t._p.aesthetics.advertisingLabelText + " - ";
          advertiserLabel.style.fontSize = "small";
          advertiserLabel.style.lineHeight = "1.5";
          advertiserLabel.style.color = "#2c2c2c";
          advertiserLabel.style.position = "absolute";
          advertiserLabel.style.marginTop = "-0.3pc";
          wrapper.appendChild(advertiserLabel);
        }

        wrapper.appendChild(videoContainer);

        const videoElement = _t._u.D.createElement("video");
        videoElement.id = "vidsrv_content_video";
        videoElement.setAttribute("playsinline", "");
        // "vjs-default-skin vjs-theme-city"
        videoElement.classList.add("video-js", "vjs-default-skin");
        videoElement.style.cursor = "pointer";
        videoElement.controls = true;
        videoElement.muted = muted;

        if (isMobile) {
          videoElement.muted = false;
        } else {
          if (autoPlay && !muted && !userConsent) {
            videoElement.muted = false;
          }
        }

        videoContainer.appendChild(videoElement);
        let playlistAdjust;

        const playlistUi = _t._u.D.createElement("div");
        playlistUi.id = "bsrv-playlist";
        playlistUi.classList.add("vjs-playlist");
        _t._p.aesthetics.mobileShowPlaylist
          ? playlistUi.classList.add("mobilePlaylist-enabled")
          : playlistUi.classList.add("mobilePlaylist-disabled");
        playlistAdjust = placeHolderWidth - (playerWidth + 130);
        if (
          _t._p.aesthetics.playlistPosition === "bottom" ||
          playlistAdjust < 10
        ) {
          videoContainer.appendChild(playlistUi);
        } else {
          if (
            _t._p.aesthetics.showPlaylist &&
            _t._p.aesthetics.playlistPosition === "outer-right" &&
            playlistAdjust > 10
          ) {
            playlistUi.classList.add("bsrv-plst-outerRight-enable");
            wrapper.classList.add("bsrv-plst-outerRight-enables");
          }
          if (
            _t._p.aesthetics.showPlaylist &&
            _t._p.aesthetics.playlistPosition === "outer-left" &&
            playlistAdjust > 10
          ) {
            playlistUi.classList.add("bsrv-plst-outerLeft-enable");
            wrapper.classList.add("bsrv-plst-outerLeft-enables");
          }

          wrapper.appendChild(playlistUi);
        }

        var tmsrv_player = tm_videojs(
          "vidsrv_content_video",
          {
            height: playerHeight,
            width: playerWidth + "pc",
            autoplay: autoPlay && !playOnView && !isPrerollEn,

            responsive: _t._p.aesthetics.isResponsive || true,
            // inactivityTimeout: 1e3,
            breakpoints: {
              small: 412,
              medium: 540,
              large: 1024,
              xlarge: 1440,
            },
            controlBar: {
              fullscreenToggle: _t._p.aesthetics.fullscreenToggle,
              pictureInPictureToggle: false,
              playToggle: _t._p.aesthetics.playPauseButton,
              remainingTimeDisplay: _t._p.aesthetics.duration,
              volumePanel: _t._p.aesthetics.soundButton
                ? {
                    inline: true,
                    volumeControl: {
                      horizontal: true,
                    },
                  }
                : false,
              durationchange: true,
              audioTrackButton: true,
              QualitySelector: true,
              // subCapsButton: true,
              chaptersButton: true,
              children: [
                "playToggle",
                "skipBackward",
                "skipForward",
                "volumePanel",
                _t._p.aesthetics.duration && "currentTimeDisplay",
                _t._p.aesthetics.duration && "timeDivider",
                _t._p.aesthetics.duration && "durationDisplay",
                "progressControl",
                "liveDisplay",
                "seekToLive",
                "remainingTimeDisplay",
                "customControlSpacer",
                "chaptersButton",
                "descriptionsButton",
                // 'subsCapsButton',
                "audioTrackButton",
                "pictureInPictureToggle",
                "playbackRateMenuButton",
                "playlistToggle",
                "qualitySelector",
                "fullscreenToggle",
              ],
            },
            bigPlayButton: false,
          },
          function () {
            var player = this;

            if (player.log && player.log.level) {
              player.log.level("off");
            }
            if (_t._p.aesthetics.showVolumeWidget) {
              const allowedDevices = _t._p.aesthetics.volumeWidgetDevices.map(
                (d) => d.toLowerCase(),
              );
              const sessionType = _t._p.aesthetics.widget_frequency; // "tab", "browser", "lifetime"
              const WIDGET_KEY = "bx_external_volume_widget_shown";

              function addExternalVolumeWidget() {
                // 1) Inject CSS (once)
                if (!document.getElementById("ext-vol-widget-styles")) {
                  var css = `
                                .external-volume-widget {
                                position: fixed;
                                top: 50%;
                                ${
                                  _t._p.aesthetics.widgetPosition === "right"
                                    ? "right: 0.5rem;"
                                    : "left: 0.5rem;"
                                }
                                transform: translateY(-50%);
                                width: 34px;           /* total widget width */
                                height: 250px;         /* total widget height */
                                background: rgba(0,0,0,0.6);
                                padding: 1rem;
                                box-sizing: border-box;
                                border-radius: 1.5rem;
                                display: flex;
                                flex-direction: column;
                                align-items: center;
                                justify-content: space-between; /* spread close / slider / mute */
                                z-index: 9999;
                                touch-action: none;
                                }

                                .external-volume-widget button {
                                // background: none;
                                border: none;
                                color: white;
                                font-size: 1.2rem;
                                cursor: pointer;
                                }

                                .external-volume-widget .close-btn {
                                top: 0.25rem;
                                right: 0.25rem;
                                font-size: 1rem;
                                }

                                .external-volume-widget input[type=range] {
                                -webkit-appearance: none;
                                width: 140px;          /* length of the track before rotation */
                                height: 4px;
                                transform: rotate(-90deg);
                                transform-origin: 50% 50%;
                                }

                                .external-volume-widget input[type=range]::-webkit-slider-thumb {
                                -webkit-appearance: none;
                                width: 16px;
                                height: 16px;
                                border-radius: 50%;
                                background: #fff;
                                cursor: pointer;
                                }

                                .external-volume-widget input[type=range]::-moz-range-thumb {
                                width: 16px;
                                height: 16px;
                                border-radius: 50%;
                                background: #fff;
                                cursor: pointer;
                                }
                                `;

                  var style = document.createElement("style");
                  style.id = "ext-vol-widget-styles";
                  style.appendChild(document.createTextNode(css));
                  document.head.appendChild(style);
                }

                // 2) Platform check
                // var ua = navigator.userAgent;
                // var isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
                // var isSafariDesktop = /^((?!chrome|android).)*safari/i.test(ua);
                // if (!(isIOS || isSafariDesktop)) {
                //     return;
                // }

                // 3) Build widget
                var widget = document.createElement("div");
                widget.className = "external-volume-widget";

                var closeBtn = document.createElement("button");
                closeBtn.className = "close-btn widget-close-btn";
                // closeBtn.textContent = '✕';
                widget.appendChild(closeBtn);

                var muteBtn = document.createElement("button");
                muteBtn.style.outline = "none";

                var slider = document.createElement("input");
                slider.type = "range";
                slider.min = 0;
                slider.max = 100;
                slider.step = 1;
                widget.appendChild(slider);
                widget.appendChild(muteBtn);

                document.body.appendChild(widget);

                // 4) State & init
                var lastVol = player.volume() || 0.5;
                slider.value = player.volume() * 100;
                player.muted() || player.volume() === 0
                  ? muteBtn.classList.add("volume-mute")
                  : muteBtn.classList.add("volume-on");

                // 5) Events
                slider.addEventListener("input", function () {
                  var v = slider.value / 100;
                  player.muted(false);
                  player.volume(v);
                  if (v > 0) lastVol = v;
                  muteBtn.classList.remove("volume-mute", "volume-on");
                  v === 0
                    ? muteBtn.classList.add("volume-mute")
                    : muteBtn.classList.add("volume-on");
                });

                muteBtn.addEventListener("click", function () {
                  if (player.muted() || player.volume() === 0) {
                    player.muted(false);
                    player.volume(lastVol);
                  } else {
                    lastVol = player.volume();
                    player.volume(0);
                    player.muted(true);
                  }
                  slider.value = player.volume() * 100;
                  muteBtn.classList.remove("volume-mute", "volume-on");
                  player.muted()
                    ? muteBtn.classList.add("volume-mute")
                    : muteBtn.classList.add("volume-on");
                });

                closeBtn.addEventListener("click", function () {
                  widget.style.display = "none";

                  if (sessionType === "tab") {
                    sessionStorage.setItem(WIDGET_KEY, "true");
                  } else if (sessionType === "browser") {
                    const expiryKey = WIDGET_KEY + "_expiry";
                    const currentTime = Date.now();
                    const frequency = parseInt(
                      _t._p.aesthetics.widget_browserSession,
                    ); // e.g., 2
                    const sessionUnit =
                      _t._p.aesthetics.widget_browserSessionTimeFrame; // e.g., "h", "m", "d"
                    let intervalTime = 0;

                    if (sessionUnit.includes("h")) {
                      intervalTime = ((1 * 60) / frequency) * 60 * 1e3;
                    } else if (sessionUnit.includes("m")) {
                      intervalTime = (1 / frequency) * 60 * 1e3;
                    } else if (sessionUnit.includes("d")) {
                      intervalTime = ((1 * 24) / frequency) * 60 * 60 * 1e3;
                    }

                    sessionStorage.setItem(WIDGET_KEY, "true");
                    sessionStorage.setItem(
                      expiryKey,
                      currentTime + intervalTime,
                    );
                  } else if (sessionType === "lifetime") {
                    const shownCountKey = WIDGET_KEY + "_count";
                    const currentCount =
                      parseInt(localStorage.getItem(shownCountKey)) || 0;
                    localStorage.setItem(shownCountKey, currentCount + 1); //  increment only on close
                  }

                  if (isMobile && isIOS && player.muted()) {
                    const audioContext = new (
                      window.AudioContext || window.webkitAudioContext
                    )();
                    const track = audioContext.createMediaElementSource(
                      document.querySelector("video"),
                    );
                    const gainNode = audioContext.createGain();
                    gainNode.gain.value = 0.02; // Set volume level
                    track.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                  }
                });
              }

              function manageVolumeWidgetSession() {
                const currentTime = Date.now();
                const frequency = parseInt(
                  _t._p.aesthetics.widget_browserSession,
                ); // e.g., 2
                const sessionUnit =
                  _t._p.aesthetics.widget_browserSessionTimeFrame; // e.g., "h", "m", "d"
                let intervalTime = 0;

                if (sessionUnit.includes("h")) {
                  intervalTime = ((1 * 60) / frequency) * 60 * 1e3;
                } else if (sessionUnit.includes("m")) {
                  intervalTime = (1 / frequency) * 60 * 1e3;
                } else if (sessionUnit.includes("d")) {
                  intervalTime = ((1 * 24) / frequency) * 60 * 60 * 1e3;
                }

                const expiryKey = WIDGET_KEY + "_expiry";
                const storedExpiry = sessionStorage.getItem(expiryKey);

                if (!storedExpiry || currentTime > parseInt(storedExpiry)) {
                  sessionStorage.removeItem(WIDGET_KEY);
                  sessionStorage.removeItem(expiryKey);
                  addExternalVolumeWidget(this);
                  sessionStorage.setItem(WIDGET_KEY, "true");
                  sessionStorage.setItem(expiryKey, currentTime + intervalTime);
                }
              }

              const deviceFlags = {
                desktop: !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent),
                iphone: /iPhone/i.test(navigator.userAgent),
                ipad: /iPad/i.test(navigator.userAgent),
                android: /Android/i.test(navigator.userAgent),
              };

              const currentDevice = Object.entries(deviceFlags).find(
                ([device, match]) => match,
              )?.[0];

              if (currentDevice && allowedDevices.includes(currentDevice)) {
                if (sessionType === "tab") {
                  if (!sessionStorage.getItem(WIDGET_KEY)) {
                    addExternalVolumeWidget(this);
                    // sessionStorage.setItem(WIDGET_KEY, "true");
                  }
                } else if (sessionType === "browser") {
                  manageVolumeWidgetSession(this);
                } else if (sessionType === "lifetime") {
                  const lifetimeLimit =
                    parseInt(_t._p.aesthetics.widget_lifetimeSession) || 1;
                  const shownCountKey = WIDGET_KEY + "_count";
                  const currentCount =
                    parseInt(localStorage.getItem(shownCountKey)) || 0;

                  if (currentCount < lifetimeLimit) {
                    addExternalVolumeWidget(this);
                  }
                }
              }
            }
          },
        );
        let firstLoadEvent = true;
        if (autoPlay && !playOnView && !isPrerollEn) {
          if (_t._u && typeof _t._u.tevt === "function" && firstLoadEvent) {
            var json = {
              event: "pStart",
              id: _t.adUnitID,
              pid: _t.pid,
              value: true,
            };

            _t._u.tevt(json);
            firstLoadEvent = false;
          }
        }

        // tmsrv_player.on('play', function () {
        //     isPlayerPlaying = true;
        // });

        // tmsrv_player.on('pause', function () {
        //     isPlayerPlaying = false;

        // });

        if (
          _t.aDomain === "www.sanook.com" ||
          _t.aDomain === "www.matichon.co.th" ||
          _t.aDomain === "www.goodreturns.in" ||
          _t.aDomain === "www.khaosod.co.th" ||
          _t.aDomain === "www.manoramaonline.com" ||
          _t.aDomain === "www.idntimes.com"
        ) {
          if (isMobile && isIOS) {
            const audioContext = new (
              window.AudioContext || window.webkitAudioContext
            )();
            const track = audioContext.createMediaElementSource(
              document.querySelector("video"),
            );
            const gainNode = audioContext.createGain();
            gainNode.gain.value = 0.02; // Set volume level
            track.connect(gainNode);
            gainNode.connect(audioContext.destination);
          }
        }

        let previousMuteState = tmsrv_player.muted();

        function playContent() {
          if (CheckPlayerMode() && isAdPlaying) {
            playerLogs &&
              log("Ad is currently playing — attempting to resume ads.");
            if (
              typeof adsManager !== "undefined" &&
              typeof adsManager.resume === "function"
            ) {
              adsManager.resume();
            } else {
              playerLogs && console.warn("adsManager.resume is not available.");
            }
            return;
          }

          tmsrv_player
            .play()
            .then(() => {
              playerLogs && log("content play succeeded.");
            })
            .catch((error) => {
              playerLogs && console.error("Video playback failed:", error);

              if (tmsrv_player.paused()) {
                setTimeout(() => {
                  tmsrv_player.muted(true);

                  tmsrv_player
                    .play()
                    .then(() => {
                      playerLogs &&
                        log("Muted autoplay succeeded after error.");
                    })
                    .catch((err) => {
                      playerLogs &&
                        console.error("Muted retry also failed:", err);
                    });
                }, 50);
              }
            });
        }

        function pauseContent() {
          if (isAdPlaying) {
            adsManager.pause();
          } else {
            tmsrv_player.pause();
          }
        }

        document.addEventListener("visibilitychange", function () {
          if (document.hidden) {
            hideOverlay();
            isTabActive = false;
            if (!continuePlayerOnTabView) {
              pauseContent();
            }
          } else {
            isTabActive = true;

            if (!continuePlayerOnTabView) {
              playContent();
            }
          }
        });

        if (_t._p.aesthetics.qualitySelector) {
          tmsrv_player.hlsQualitySelector({
            displayCurrentQuality: true,
          });
        }

        if (_t._p.aesthetics.qualitySelector && isSafari) {
          tmsrv_player.ready(() => {
            const qualityLevels = {
              "240p": "240p",
              "360p": "360p",
              "480p": "480p",
              "720p": "720p",
              Auto: "Auto",
            };
            const qualitySelector = document.querySelector(
              ".vjs-quality-selector",
            );
            const menuContent = qualitySelector
              ? qualitySelector.querySelector(".vjs-menu-content")
              : null;
            const qualityButton = document.querySelector(
              ".vjs-quality-selector .vjs-icon-placeholder",
            );
            const qualityOptions = `
                                <li class="vjs-menu-title" tabindex="-1">Quality</li>
                                ${Object.keys(qualityLevels)
                                  .map(
                                    (quality) => `
                                    <li class="vjs-menu-item" data-quality="${quality}" tabindex="-1" role="menuitemradio" aria-disabled="false" aria-checked="${
                                      quality === "auto"
                                    }">
                                        <span class="vjs-menu-item-text">${quality}</span>
                                        <span class="vjs-control-text" aria-live="polite">${
                                          quality === "auto" ? ", selected" : ""
                                        }</span>
                                    </li>
                                `,
                                  )
                                  .join("")}
                            `;
            if (menuContent) {
              menuContent.innerHTML = qualityOptions;
              menuContent.querySelectorAll(".vjs-menu-item").forEach((item) => {
                item.addEventListener("click", () => {
                  const selectedQuality = item.getAttribute("data-quality");
                  setQuality(selectedQuality);
                  menuContent
                    .querySelectorAll(".vjs-menu-item")
                    .forEach((el) => {
                      el.setAttribute("aria-checked", "false");
                      el.querySelector(".vjs-control-text").textContent = "";
                      el.classList.remove("vjs-selected");
                    });
                  item.setAttribute("aria-checked", "true");
                  item.querySelector(".vjs-control-text").textContent =
                    ", selected";
                  item.classList.add("vjs-selected");

                  if (qualityButton) {
                    qualityButton.textContent = selectedQuality;
                  }
                  collapseMenu();
                });
              });
            }

            function setQuality(quality) {
              // const hlsUrl = qualityLevels[quality];
              // if (video.canPlayType('application/vnd.apple.mpegurl')) {
              //     player.src({ src: hlsUrl, type: 'application/x-mpegURL' });
              //     player.play();
              // } else if (Hls.isSupported()) {
              // } else {
              //     alert('Your browser does not support HLS playback.');
              // }
            }

            function collapseMenu() {
              const menuContent = document.querySelector(
                ".vjs-quality-selector .vjs-menu",
              );
              if (menuContent) {
                menuContent.classList.add("vjs-hidden");
              }
            }
            setQuality("auto");
          });
        }

        let options = {};

        let isPlayerReady = false;
        let userClickedOnUnumteBtn = false;

        if (volumePlayer != undefined) {
          tmsrv_player.volume(volumePlayer);
        } else {
          tmsrv_player.volume(0.02);
        }

        let contentStartDelaySlots = 0;

        if (adsState === "slots") {
          contentStartDelaySlots = isMobile
            ? _t._p.config.mobileAdConfig.preRollSlots.adTimeout
            : _t._p.config.preRollSlots.adTimeout;
        }

        let waiting_time = 0;
        if (adsState === "breakingAds") {
          waiting_time = isPrerollEn ? contentStartDelay * 1e3 : 2000;
        } else {
          waiting_time = isPrerollEn ? contentStartDelaySlots * 1e3 : 2000;
        }

        let firstLoad = true;
        let firstContentPlayback = true;
        const startPlayer = (isClick = false) => {
          tmsrv_player.getChild("loadingSpinner").show();
          const adTimeout =
            (adsState === "breakingAds" || adsState === "slots") &&
            isPrerollEn &&
            firstContentPlayback
              ? waiting_time
              : 200;

          setTimeout(() => {
            tmsrv_player.controls(true);
            tmsrv_player.getChild("loadingSpinner").hide();

            if (_t._u && typeof _t._u.tevt === "function" && firstLoadEvent) {
              var json = {
                event: "pStart",
                id: _t.adUnitID,
                pid: _t.pid,
                value: true,
              };

              _t._u.tevt(json);
              firstLoadEvent = false;
            }

            if (!isAdPlaying) {
              tmsrv_player
                .play()
                .then(() => {
                  playerLogs && log("Initial play succeeded.");
                })
                .catch((error) => {
                  if (error.name === "AbortError") {
                    playerLogs &&
                      console.warn(
                        "Play request was aborted — safe to ignore.",
                      );
                    return;
                  }
                  playerLogs && console.error("Video playback failed:", error);

                  // Only retry muted autoplay if player is paused
                  if (tmsrv_player.paused()) {
                    playerLogs && console.warn("player muted");
                    // Delay mute to avoid interfering with playback
                    setTimeout(() => {
                      tmsrv_player.muted(true);
                      runEventChecksInPlayer();
                      tmsrv_player
                        .play()
                        .then(() => {
                          isUserInteractedwithPageOrNot = false;
                          playerLogs &&
                            log("Muted autoplay succeeded after error.");
                        })
                        .catch((err) => {
                          playerLogs &&
                            console.error("Muted retry also failed:", err);
                          isUserInteractedwithPageOrNot = false;
                        });
                    }, 50);
                  }
                });
            }

            hideOverlay();

            // handlePlayback();
            if (firstContentPlayback) {
              firstContentPlayback = false;
            }

            if (isPrerollReq) {
              isPrerollReq = false;
            }

            if (_t._u && typeof _t._u.tevt === "function") {
              var json = {
                event: isPrerollReq ? "prerollReq" : "midrollReq",
                id: _t.adUnitID,
                pid: _t.pid,
                value: 1,
              };

              _t._u.tevt(json);
            } else {
            }
          }, adTimeout);
        };

        if (isPrerollEn && !playOnView) {
          startPlayer();
        }

        const changeVolumeState = (sound = false, type = "page") => {
          if (tmsrv_player.ads && tmsrv_player.ads.isAdPlaying()) {
            let volumelevel;
            if (type === "page") {
              volumelevel = volumePageInteraction;
            } else if (type === "player") {
              volumelevel = volumePlayerInteraction;
            }

            tmsrv_player.volume(volumelevel);
            tmsrv_player.muted(sound);
          } else {
            tmsrv_player.muted(sound);
          }
        };

        if (!sessionStorage.getItem("visited")) {
          sessionStorage.setItem("visited", "true");
          AreYouCameFistTimeHere = true;
        } else {
          AreYouCameFistTimeHere = false;
        }

        tmsrv_player.el().addEventListener("click", (event) => {
          event.stopPropagation();
          if (playerInteraction && !isUserInteractedwithPageOrNot) {
            tmsrv_player.volume(volumePlayerInteraction);
            tmsrv_player.muted(!tmsrv_player.muted());
            isUserInteractedwithPageOrNot = true;
            updateButtonDisplay();
          }

          const isAdPlaying =
            tmsrv_player.ads &&
            tmsrv_player.ads.isAdPlaying &&
            tmsrv_player.ads.isAdPlaying();

          if (!isAdPlaying) {
            if (!event.target.closest(".vjs-play-control")) {
              if (tmsrv_player.paused()) {
                // tmsrv_player.play();
                tmsrv_player
                  .play()
                  .then(() => {
                    playerLogs && log("Initial play succeeded..");
                  })
                  .catch((error) => {
                    if (error.name === "AbortError") {
                      playerLogs &&
                        console.warn(
                          "Play request was aborted — safe to ignore.",
                        );
                      return;
                    }
                    playerLogs &&
                      console.error("Video playback failed:", error);

                    if (tmsrv_player.paused()) {
                      setTimeout(() => {
                        tmsrv_player.muted(true);

                        tmsrv_player
                          .play()
                          .then(() => {
                            playerLogs &&
                              log("Muted autoplay succeeded after error.");
                          })
                          .catch((err) => {
                            playerLogs &&
                              console.error("Muted retry also failed:", err);
                          });
                      }, 50);
                    }
                  });
              }
            }
          }
        });

        function requestAdsIfReady() {
          if (adsManager) {
            adsManager.stop();
            // tmsrv_player.ima.requestAds();
            tmsrv_player.ima.requestAds(autoPlay);
          } else {
            setTimeout(requestAdsIfReady, 2000);
          }
        }

        tmsrv_player.on("fullscreenchange", function (event) {
          event.preventDefault();
          event.stopPropagation();

          if (tmsrv_player.isFullscreen()) {
          } else {
            if (isIOS && !isAdPlaying) {
              // tmsrv_player.play();
              tmsrv_player.play().catch((error) => {
                if (error.name === "AbortError") {
                  playerLogs &&
                    console.warn("Play request was aborted — safe to ignore.");
                  return;
                }
                playerLogs && console.error("Video playback failed:", error);

                // Try muted autoplay again
                tmsrv_player.muted(true);
                tmsrv_player
                  .play()
                  .then(() => {
                    playerLogs && log("Muted autoplay succeeded after error.");
                  })
                  .catch((err) => {
                    playerLogs &&
                      console.error("Muted retry also failed:", err);
                  });
              });
            }
          }
        });

        function syncMuteStateWithIMA() {
          const isMuted = tmsrv_player.muted();
          const currentVolume = tmsrv_player.volume();

          if (adsManager) {
            adsManager.setVolume(isMuted ? 0 : currentVolume);
          }
        }

        function syncMuteStateWithVideojs() {
          if (adsManager) {
            const adVolume = adsManager.getVolume();
            const isMuted = adVolume === 0;

            if (!isIOS) {
              tmsrv_player.muted(isMuted);
              tmsrv_player.volume(adVolume);
            } else {
              tmsrv_player.muted(true);
            }
          }
        }
        let audioSent = false;

        tmsrv_player.on("volumechange", function () {
          if (isPlayerReady && !isAdPlaying) {
            const currentMuteState = tmsrv_player.muted();

            if (currentMuteState !== previousMuteState && !isCreative) {
              if (currentMuteState) {
                if (isMobile) {
                  tmsrv_player.ima.changeAdTag(
                    _t._p.config.mobileAdConfig.vast_mute,
                  );
                } else {
                  tmsrv_player.ima.changeAdTag(_t._p.config.vast_mute);
                }
              } else {
                if (isMobile) {
                  tmsrv_player.ima.changeAdTag(
                    _t._p.config.mobileAdConfig.vastTag,
                  );
                } else {
                  tmsrv_player.ima.changeAdTag(_t._p.config.vastTag);
                }
              }

              previousMuteState = currentMuteState;

              syncMuteStateWithIMA();
            }
          }

          if (!audioSent && _t._u && typeof _t._u.tevt === "function") {
            audioSent = true;
            var json = {
              event: "pAudio",
              id: _t.adUnitID,
              pid: _t.pid,
              value: tmsrv_player.volume() * 100,
            };

            _t._u.tevt(json);
          }
        });

        function CheckPlayerMode() {
          if (
            tmsrv_player &&
            tmsrv_player.ads &&
            typeof tmsrv_player.ads.isInAdMode === "function"
          ) {
            try {
              let result = tmsrv_player.ads.isInAdMode();
              return result;
            } catch (error) {
              playerLogs && console.error("Error calling isInAdMode:", error);
              return false;
            }
          } else {
            playerLogs &&
              console.error(
                "tmsrv_player.ads.isInAdMode is not a function or tmsrv_player.ads is undefined.",
              );
            return false;
          }
        }

        function isAdActive() {
          if (
            !tmsrv_player ||
            !tmsrv_player.ads ||
            typeof tmsrv_player.ads.isInAdMode !== "function"
          ) {
            playerLogs &&
              console.error(
                "IMA plugin not initialized or isInAdMode() missing.",
              );
            return false;
          }

          let inAdMode;
          try {
            inAdMode = tmsrv_player.ads.isInAdMode();
          } catch (err) {
            playerLogs &&
              console.error(
                "Error calling tmsrv_player.ads.isInAdMode():",
                err,
              );
            return false;
          }

          if (!inAdMode) {
            return false;
          }

          let state = "inAdMode"; // default

          if (typeof adsManager !== "undefined" && adsManager !== null) {
            if (typeof adsManager.getAdPaused === "function") {
              if (adsManager.getAdPaused()) {
                state = "paused";
              } else {
                if (
                  typeof adsManager.getAd === "function" &&
                  adsManager.getAd() &&
                  typeof adsManager.getAd().isLinear === "function" &&
                  adsManager.getAd().isLinear()
                ) {
                  state = "playing";
                }
              }
            }
          }

          switch (state) {
            case "playing":
              return true;

            case "paused":
              return true;

            case "inAdMode":
              return true;

            default:
              return false;
          }
        }

        if (_t._p.aesthetics.playbackRates) {
          tmsrv_player.playbackRates([0.5, 1, 2]);
        }

        if (_t._p.aesthetics.previousNextButton) {
          var prevButton = tmsrv_player.controlBar.addChild("button", {}, 1);
          var prevButtonDom = prevButton.el();
          prevButtonDom.innerHTML =
            '<span class="vjs-icon-previous-item"></span>';
          prevButtonDom.title = "Previous";
          prevButtonDom.className = "vjs-control vjs-button bsrv-video-navBtns";

          function previousButtonClickHandler() {
            tmsrv_player.playlist.previous();
          }
          prevButtonDom.addEventListener("click", previousButtonClickHandler);
          prevButtonDom.addEventListener(
            "touchstart",
            previousButtonClickHandler,
          );

          var nextButton = tmsrv_player.controlBar.addChild("button", {}, 4);
          var nextButtonDom = nextButton.el();
          nextButtonDom.innerHTML = '<span class="vjs-icon-next-item"></span>';
          nextButtonDom.title = "Next";
          nextButtonDom.className = "vjs-control vjs-button bsrv-video-navBtns";

          function nextButtonClickHandler() {
            tmsrv_player.playlist.next();
          }
          nextButtonDom.addEventListener("click", nextButtonClickHandler);
          nextButtonDom.addEventListener("touchstart", nextButtonClickHandler);
        }

        if (_t._p.aesthetics.backwordForwordButton) {
          var backwordButton = tmsrv_player.controlBar.addChild(
            "button",
            {},
            2,
          );
          var backwordButtonDom = backwordButton.el();
          backwordButtonDom.innerHTML =
            '<span class="vjs-icon-backword-item"></span>';
          backwordButtonDom.title = "Rewind 5 secs";
          backwordButtonDom.className =
            "vjs-control vjs-button bsrv-video-navBtns";

          function backwordButtonClickHandler() {
            tmsrv_player.currentTime(tmsrv_player.currentTime() - 5);
          }
          backwordButtonDom.addEventListener(
            "click",
            backwordButtonClickHandler,
          );
          backwordButtonDom.addEventListener(
            "touchstart",
            backwordButtonClickHandler,
          );

          var forwordButton = tmsrv_player.controlBar.addChild("button", {}, 3);
          var forwordButtonDom = forwordButton.el();
          forwordButtonDom.innerHTML =
            '<span class="vjs-icon-forword-item"></span>';
          forwordButtonDom.title = "Farward 5 secs";
          forwordButtonDom.className =
            "vjs-control vjs-button bsrv-video-navBtns";

          function forwordButtonClickHandler() {
            tmsrv_player.currentTime(tmsrv_player.currentTime() + 5);
          }
          forwordButtonDom.addEventListener("click", forwordButtonClickHandler);
          forwordButtonDom.addEventListener(
            "touchstart",
            forwordButtonClickHandler,
          );
        }

        if (_t._p.aesthetics.showPlaylist && !isMobile) {
          var playlistToggle = tmsrv_player.controlBar.addChild(
            "button",
            {},
            16,
          );
          var playlistToggleDom = playlistToggle.el();
          playlistToggleDom.innerHTML =
            '<span class="vjs-icon-show-playlists"></span>';
          playlistToggleDom.title = "Hide Playlists";
          playlistToggleDom.className =
            "vjs-control vjs-button bsrv-video-playlistToggle";
          // playlistToggleDom.style.order = 4;

          function playlistToggleClickHandler() {
            if (playlistUi.style.display === "none") {
              playlistUi.style.display = "flex";
              playlistToggleDom.title = "Hide Playlists";
              Banner.style.marginTop = "-0.8pc";
            } else {
              playlistUi.style.display = "none";
              playlistToggleDom.title = "Show Playlists";
              Banner.style.marginTop = 0;
            }
          }
          playlistToggleDom.addEventListener(
            "click",
            playlistToggleClickHandler,
          );
          playlistToggleDom.addEventListener(
            "touchstart",
            playlistToggleClickHandler,
          );
        }

        let overlay;
        let floating;
        let playBtn;
        let pauseBtn;
        let isMouseInsidePlayer = false;
        let loadingState = false;

        function handlePlayback() {
          try {
            if (
              tmsrv_player.ads &&
              typeof tmsrv_player.ads.isInAdMode === "function"
            ) {
              if (!tmsrv_player.ads.isInAdMode()) {
                // tmsrv_player.play();
              }
            } else {
            }
          } catch (error) {
            playerLogs && console.error("Error in handlePlayback:", error);
          }
        }

        function updateButtonDisplay() {
          if (playBtn && pauseBtn) {
            if (tmsrv_player.paused()) {
              playBtn.style.display = "block";
              pauseBtn.style.display = "none";
            } else {
              playBtn.style.display = "none";
              pauseBtn.style.display = "block";
            }
          }
        }

        function showOverlayStart() {
          if (true && !floating) {
            const overlayContent = _t._u.D.createElement("div");
            overlayContent.classList.add("my-overlay");

            overlayContent.addEventListener(
              "click",
              (event) => {
                event.stopPropagation();
                event.preventDefault();

                if (playerInteraction || true) {
                  if (!isUserInteractedwithPageOrNot) {
                    tmsrv_player.muted(false);
                    tmsrv_player.volume(volumePlayerInteraction);
                    isUserInteractedwithPageOrNot = true;
                  }

                  if (tmsrv_player.paused() && !isAdPlaying) {
                    tmsrv_player.play();
                  } else {
                    tmsrv_player.pause();
                  }
                } else {
                  if (tmsrv_player.paused()) {
                    tmsrv_player.play();
                  } else {
                    tmsrv_player.pause();
                  }
                }

                if (_t._u && typeof _t._u.tevt === "function") {
                  let json = {
                    event: "click",
                    id: _t.adUnitID,
                    pid: _t.pid,
                    value: 1,
                  };

                  _t._u.tevt(json);
                } else {
                }
              },
              true,
            );

            overlayContent.classList.add("my-overlay-bkgd");
            playBtn = _t._u.D.createElement("button");
            playBtn.classList.add("overlay-button");
            playBtn.classList.add("center-button");
            playBtn.classList.add("btn-interact");
            playBtn.innerHTML =
              '<span class="controls-btn vjs-icon-overlay-play-btn"></span>';

            playBtn.addEventListener("click", function (event) {
              event.stopPropagation();
              event.preventDefault();

              playBtn.classList.remove("btn-interact");
              overlayContent.classList.remove("my-overlay-bkgd");

              if (playerInteraction && !isUserInteractedwithPageOrNot) {
                tmsrv_player.volume(volumePlayerInteraction);
                isUserInteractedwithPageOrNot = true;
              }
              tmsrv_player.play();

              if (_t._u && typeof _t._u.tevt === "function") {
                let json = {
                  event: "click",
                  id: _t.adUnitID,
                  pid: _t.pid,
                  value: 1,
                };

                _t._u.tevt(json);
              } else {
              }
            });

            overlayContent.appendChild(playBtn);

            pauseBtn = _t._u.D.createElement("button");
            pauseBtn.classList.add("overlay-button");
            pauseBtn.classList.add("center-button");
            pauseBtn.innerHTML =
              '<span class="controls-btn vjs-icon-overlay-pause-btn"></span>';
            pauseBtn.addEventListener("click", function (event) {
              event.stopPropagation();
              overlayContent.classList.add("my-overlay-bkgd");
              if (playerInteraction && !isUserInteractedwithPageOrNot) {
                tmsrv_player.volume(volumePlayerInteraction);
                isUserInteractedwithPageOrNot = true;
              }
              tmsrv_player.pause();

              if (_t._u && typeof _t._u.tevt === "function") {
                let json = {
                  event: "click",
                  id: _t.adUnitID,
                  pid: _t.pid,
                  value: 1,
                };

                _t._u.tevt(json);
              } else {
              }
            });
            overlayContent.appendChild(pauseBtn);

            overlay = tmsrv_player.overlay({
              content: overlayContent,
              overlays: [
                {
                  start: "loadeddata",
                },
              ],
            });

            updateButtonDisplay();

            tmsrv_player.on("play", updateButtonDisplay);
            tmsrv_player.on("pause", updateButtonDisplay);

            if (imageLink && textElement) {
              // textElement.style.display = 'block';
              textElement.style.visibility = "visible";
              textElement.style.opacity = 1;
              textElement.style.transition = "visibility .1s, opacity .1s";
            }
            if (contentTitle) {
              // contentTitle.style.display = 'block';
              contentTitle.style.visibility = "visible";
              contentTitle.style.opacity = 1;
              contentTitle.style.transition = "visibility .1s, opacity .1s";
            }
            if (infoContainer) {
              infoContainer.style.visibility = "visible";
              infoContainer.style.opacity = 1;
              infoContainer.style.transition = "visibility .1s, opacity .1s";
            }
          }
        }

        function showOverlay() {
          if (isAdPlaying) return;
          if (!overlay) {
            const overlayContent = _t._u.D.createElement("div");
            overlayContent.classList.add("my-overlay");
            overlayContent.addEventListener(
              "click",
              (event) => {
                event.stopPropagation();
                event.preventDefault();

                if (playerInteraction || true) {
                  if (!isUserInteractedwithPageOrNot) {
                    tmsrv_player.muted(false);
                    tmsrv_player.volume(volumePlayerInteraction);
                    isUserInteractedwithPageOrNot = true;
                  }

                  if (tmsrv_player.paused()) {
                    tmsrv_player.play();
                  } else {
                    tmsrv_player.pause();
                  }
                }

                if (_t._u && typeof _t._u.tevt === "function") {
                  let json = {
                    event: "click",
                    id: _t.adUnitID,
                    pid: _t.pid,
                    value: 1,
                  };

                  _t._u.tevt(json);
                } else {
                }
              },
              true,
            );

            overlayContent.classList.add("my-overlay-bkgd");
            playBtn = _t._u.D.createElement("button");
            playBtn.classList.add("overlay-button");
            playBtn.classList.add("center-button");
            playBtn.classList.add("btn-interact");
            playBtn.innerHTML =
              '<span class="controls-btn vjs-icon-overlay-play-btn"></span>';

            playBtn.addEventListener("click", function (event) {
              playBtn.classList.remove("btn-interact");
              overlayContent.classList.remove("my-overlay-bkgd");

              event.stopPropagation();
              if (playerInteraction && !isUserInteractedwithPageOrNot) {
                tmsrv_player.volume(volumePlayerInteraction);
                isUserInteractedwithPageOrNot = true;
              }
              tmsrv_player.play();

              if (_t._u && typeof _t._u.tevt === "function") {
                let json = {
                  event: "click",
                  id: _t.adUnitID,
                  pid: _t.pid,
                  value: 1,
                };

                _t._u.tevt(json);
              } else {
              }
            });

            overlayContent.appendChild(playBtn);

            pauseBtn = _t._u.D.createElement("button");
            pauseBtn.classList.add("overlay-button");
            pauseBtn.classList.add("center-button");
            pauseBtn.innerHTML =
              '<span class="controls-btn vjs-icon-overlay-pause-btn"></span>';
            pauseBtn.addEventListener("click", function (event) {
              event.stopPropagation();
              overlayContent.classList.add("my-overlay-bkgd");
              if (playerInteraction && !isUserInteractedwithPageOrNot) {
                tmsrv_player.volume(volumePlayerInteraction);
                isUserInteractedwithPageOrNot = true;
              }
              tmsrv_player.pause();

              if (_t._u && typeof _t._u.tevt === "function") {
                let json = {
                  event: "click",
                  id: _t.adUnitID,
                  pid: _t.pid,
                  value: 1,
                };

                _t._u.tevt(json);
              } else {
              }
            });
            overlayContent.appendChild(pauseBtn);

            overlay = tmsrv_player.overlay({
              content: overlayContent,
              overlays: [
                {
                  start: isMobile ? "touchstart" : "mousemove",
                },
              ],
            });

            updateButtonDisplay();

            tmsrv_player.on("play", updateButtonDisplay);
            tmsrv_player.on("pause", updateButtonDisplay);

            if (imageLink && textElement) {
              // textElement.style.display = 'block';
              textElement.style.visibility = "visible";
              textElement.style.opacity = 1;
              textElement.style.transition = "visibility .1s, opacity .1s";
            }
            if (contentTitle) {
              // contentTitle.style.display = 'block';
              contentTitle.style.visibility = "visible";
              contentTitle.style.opacity = 1;
              contentTitle.style.transition = "visibility .1s, opacity .1s";
            }
            if (infoContainer) {
              infoContainer.style.visibility = "visible";
              infoContainer.style.opacity = 1;
              infoContainer.style.transition = "visibility .1s, opacity .1s";
            }
          }
        }

        function hideOverlay() {
          if (overlay) {
            overlay.remove(overlay.get()[0]);
            overlay = null;
            tmsrv_player.off("play", updateButtonDisplay);
            tmsrv_player.off("pause", updateButtonDisplay);

            if (imageLink && textElement) {
              // textElement.style.display = 'none';
              textElement.style.visibility = "hidden";
              textElement.style.opacity = 0;
              textElement.style.transition = "visibility 1s, opacity 1s";
            }
            if (contentTitle) {
              // contentTitle.style.display = 'none';
              contentTitle.style.visibility = "hidden";
              contentTitle.style.opacity = 0;
              contentTitle.style.transition = "visibility 1s, opacity 1s";
            }
            if (infoContainer) {
              infoContainer.style.visibility = "hidden";
              infoContainer.style.opacity = 0;
              infoContainer.style.transition = "visibility 1s, opacity 1s";
            }
          }
        }

        tmsrv_player.on("waiting", function () {
          hideOverlay();
        });

        let timer;

        function startHideOverlayTimer() {
          if (tmsrv_player.paused()) {
            return;
          }

          if (!floating) {
            clearTimeout(timer);
            timer = setTimeout(() => {
              if (!tmsrv_player.paused()) {
                hideOverlay();
              }
            }, 2.15e3);
          } else {
            if (!tmsrv_player.paused()) {
              hideOverlay();
            }
          }
        }

        videoContainer.addEventListener("mouseenter", (e) => {
          showOverlay();
          isMouseInsidePlayer = true;
          clearTimeout(timer);
          // handleUserInteraction(e);
          startHideOverlayTimer();
        });
        videoContainer.addEventListener("mousemove", () => {
          startHideOverlayTimer();
          showOverlay();
        });
        videoContainer.addEventListener("click", () => {
          clearTimeout(timer);
        });
        videoContainer.addEventListener("mouseleave", () => {
          isMouseInsidePlayer = false;
          startHideOverlayTimer();
        });

        const combinedPlaylist = {
          name: "Combined Playlist",
          videos: [],
        };

        for (const playlistEntry of _t._p.content.list) {
          const playlistVideoData = playlistEntry.data;
          for (const videoData of playlistVideoData) {
            const videoItem = {
              name: videoData.videoContentName.replace(/_+/g, " ").trim(),
              description: "",
              sources: [
                {
                  src: isIOS
                    ? videoData.videoContentCompressedMp4URL
                    : videoData.videoContentM3u8URL,
                  type: isIOS ? "video/mp4" : "application/x-mpegURL",
                },
              ],
              thumbnail: [
                {
                  srcset: videoData.videoContentThumbnailURL,
                  type: "image/png",
                },
                {
                  src: videoData.videoContentThumbnailURL,
                },
              ],
              poster: videoData.videoContentThumbnailURL,
            };
            combinedPlaylist.videos.push(videoItem);
          }
        }

        tmsrv_player.playlist(combinedPlaylist.videos);

        function getCurrentVideoTitle() {
          var currentItem = tmsrv_player.playlist.currentItem();
          var playlist = tmsrv_player.playlist();

          if (playlist && playlist.length > 0 && currentItem !== -1) {
            var currentVideo = playlist[currentItem];
            let videoTitle = currentVideo.name;

            videoTitle = videoTitle.replace(/_+/g, " ");

            videoTitle = videoTitle.trim();
            videoTitle = videoTitle
              .replace(/[^a-zA-Z0-9\s]/g, " ")
              .trim()
              .replace(/\s+/g, " ")
              .split(" ")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ");

            if (width < 765 || playerWidth < 640) {
              if (videoTitle.length > 30) {
                videoTitle = videoTitle.substring(0, 30) + "...";
              }
            } else {
              if (videoTitle.length > 50) {
                videoTitle = videoTitle.substring(0, 50) + "...";
              }
            }
            return videoTitle;
          }
          return "";
        }

        function getRandomInt(min, max) {
          return Math.floor(Math.random() * (max - min + 1)) + min;
        }

        let randomViews = getRandomInt(1e3, 5e3);
        let randomLikes = getRandomInt(1e2, 1e3);

        const overlayContainer = document.createElement("div");
        overlayContainer.style.position = "absolute";
        overlayContainer.style.left = "0px";
        overlayContainer.style.top = "12px";
        overlayContainer.style.padding = "10px";
        overlayContainer.style.borderRadius = "8px";
        overlayContainer.style.color = "white";
        overlayContainer.style.display = "flex";
        overlayContainer.style.flexDirection = "column";
        overlayContainer.style.alignItems = "flex-start";

        const contentTitle = document.createElement("p");
        contentTitle.className = "bsrv-video-title";
        contentTitle.style.margin = "0";
        contentTitle.style.color = "white";
        width < 765 || playerWidth < 399
          ? (contentTitle.style.fontSize = "0.6rem")
          : (contentTitle.style.fontSize = "15px");
        contentTitle.style.fontWeight = "400";
        contentTitle.style.padding = "0";

        overlayContainer.appendChild(contentTitle);

        const infoContainer = document.createElement("div");
        infoContainer.className = "bsrv-social-container";
        infoContainer.style.display = "flex";
        infoContainer.style.flexDirection = "row";
        infoContainer.style.alignItems = "flex-start";
        infoContainer.style.marginTop = "3px";
        infoContainer.style.margin = "3px 0";

        const viewsElement = document.createElement("div");
        viewsElement.className = "viewElement";

        const viewsIcon = document.createElement("span");
        viewsIcon.className = "bsrv-icon-view";
        viewsIcon.style.marginRight = "5px";
        viewsIcon.style.marginTop = "5px";
        viewsElement.appendChild(viewsIcon);

        const viewsText = document.createElement("span");
        viewsText.textContent = formatNumber(randomViews);
        viewsElement.appendChild(viewsText);

        const shareElement = document.createElement("div");
        shareElement.className = "shareElement";
        shareElement.style.display = "flex";
        shareElement.style.alignItems = "center";
        shareElement.style.cursor = "pointer";

        const shareIcon = document.createElement("span");
        shareIcon.className = "bsrv-icon-share";
        shareElement.appendChild(shareIcon);

        const likesElement = document.createElement("div");
        likesElement.className = "likesElement";

        const likesIcon = document.createElement("span");
        likesIcon.className = "bsrv-icon-thumb";
        likesIcon.style.marginRight = "5px";
        likesElement.appendChild(likesIcon);

        const likesText = document.createElement("span");
        likesText.textContent = formatNumber(randomLikes);
        likesElement.appendChild(likesText);

        function formatNumber(num) {
          if (num >= 1e3) {
            return (num / 1e3).toFixed(1) + "K";
          }
          return num;
        }

        let hasLiked = false;
        if (_t._p.aesthetics.showSocialShare && _t._p.aesthetics.like) {
          likesElement.addEventListener("click", function () {
            if (!hasLiked) {
              randomLikes++;
              likesText.textContent = formatNumber(randomLikes);
              hasLiked = true;
            }
          });
        }

        const shareOptionsContainer = document.createElement("div");
        shareOptionsContainer.className = "sm_list";
        shareOptionsContainer.style.position = "absolute";
        // shareOptionsContainer.style.top = "100%";
        // shareOptionsContainer.style.left = "0";
        if (
          _t._p.aesthetics.playlistPosition === "bottom" ||
          playlistAdjust < 10
        ) {
          shareOptionsContainer.style.bottom = "35%";
        }
        shareOptionsContainer.style.backgroundColor = "rgba(0, 0, 0, 0.8)";
        shareOptionsContainer.style.borderRadius = "8px";
        shareOptionsContainer.style.padding = "10px";
        shareOptionsContainer.style.display = "none";
        shareOptionsContainer.style.flexDirection = "row";
        // shareOptionsContainer.style.alignItems = "flex-start";
        shareOptionsContainer.style.justifyContent = "space-around";

        const copyLink = document.createElement("span");
        copyLink.style.display = "flex";
        copyLink.style.alignItems = "center";
        copyLink.style.cursor = "pointer";
        const copyIcon = document.createElement("i");
        copyIcon.className = "fa fa-link";
        copyIcon.style.marginRight = "5px";
        copyLink.appendChild(copyIcon);
        shareOptionsContainer.appendChild(copyLink);

        const copyLinkTooltip = document.createElement("span");
        copyLinkTooltip.className = "URLtooltip";
        copyLinkTooltip.id = "tooltip";
        copyLinkTooltip.innerHTML = "Copied!";
        shareOptionsContainer.appendChild(copyLinkTooltip);

        const shareWhatsapp = document.createElement("a");
        shareWhatsapp.href = "https://web.whatsapp.com";
        shareWhatsapp.target = "_blank";
        shareWhatsapp.style.display = "flex";
        shareWhatsapp.style.alignItems = "center";
        shareWhatsapp.style.cursor = "pointer";
        const whatsappIcon = document.createElement("i");
        whatsappIcon.className = "fa fa-whatsapp";
        whatsappIcon.style.marginRight = "5px";
        shareWhatsapp.appendChild(whatsappIcon);
        shareOptionsContainer.appendChild(shareWhatsapp);

        const shareEmail = document.createElement("a");
        shareEmail.href = "https://mail.google.com";
        shareEmail.target = "_blank";
        shareEmail.style.display = "flex";
        shareEmail.style.alignItems = "center";
        shareEmail.style.cursor = "pointer";
        const emailIcon = document.createElement("i");
        emailIcon.className = "fa fa-envelope";
        emailIcon.style.marginRight = "5px";
        shareEmail.appendChild(emailIcon);
        shareOptionsContainer.appendChild(shareEmail);

        const commentElement = document.createElement("span");
        commentElement.style.display = "flex";
        commentElement.style.alignItems = "center";
        commentElement.style.cursor = "pointer";
        const commentIcon = document.createElement("i");
        commentIcon.className = "fa fa-comment";
        commentIcon.style.marginRight = "5px";
        commentIcon.style.color = "white";
        commentElement.appendChild(commentIcon);
        shareOptionsContainer.appendChild(commentElement);

        const closeSocial = document.createElement("span");
        closeSocial.className = "closeSocial";
        closeSocial.style.display = "flex";
        closeSocial.style.alignItems = "center";
        closeSocial.style.cursor = "pointer";
        closeSocial.innerHTML = "&times;";
        shareOptionsContainer.appendChild(closeSocial);

        const commentsContainer = document.createElement("div");
        commentsContainer.className = "bx-comment-container";
        commentsContainer.style.display = "none";

        const commentHeader = document.createElement("h4");
        commentHeader.className = "bx-comment-header";
        commentHeader.innerHTML = "Leave a Comment";
        commentsContainer.appendChild(commentHeader);

        const commentInput = document.createElement("textarea");
        commentInput.placeholder = "Write your comment here...";
        commentInput.id = "comment-input";
        commentInput.style.alignItems = "center";
        commentsContainer.appendChild(commentInput);

        const commentButton = document.createElement("button");
        commentButton.id = "submit-btn";
        commentButton.innerHTML = "Submit";
        commentsContainer.appendChild(commentButton);

        const commentBox = document.createElement("div");
        commentBox.id = "comment-box";

        commentsContainer.appendChild(commentBox);

        const closeComments = document.createElement("span");
        closeComments.className = "bx-closeComments";
        closeComments.style.display = "flex";
        closeComments.style.alignItems = "center";
        closeComments.style.cursor = "pointer";
        closeComments.innerHTML = "&times;";
        commentsContainer.appendChild(closeComments);

        // shareElement.appendChild(shareOptionsContainer);

        if (_t._p.aesthetics.showSocialShare && _t._p.aesthetics.share) {
          shareElement.addEventListener("click", (event) => {
            event.stopPropagation();
            if (playerInteraction && !isUserInteractedwithPageOrNot) {
              tmsrv_player.volume(volumePlayerInteraction);
              tmsrv_player.muted(false);
              isUserInteractedwithPageOrNot = true;
            }

            if (shareOptionsContainer.style.display === "none") {
              shareOptionsContainer.style.display = "flex";
              shareOptionsContainer.style.direction = "row";
              videoContainer.classList.add("SocialBackdropEnabled");
              overlayContainer.style.filter = "blur(2px)";
              overlayContainer.style.pointerEvents = "none";
              imageOverlay.style.filter = "blur(2px)";
              imageOverlay.style.pointerEvents = "none";
            } else {
              hideShareContainer();
            }
          });
        }

        copyLink.addEventListener("click", () => {
          const url = window.location.href;
          navigator.clipboard.writeText(url).then(() => {
            const tooltip = document.getElementById("tooltip");
            tooltip.classList.add("show");

            setTimeout(() => {
              tooltip.classList.remove("show");
              hideShareContainer();
            }, 2000);
          });
        });
        shareWhatsapp.addEventListener("click", () => {
          hideShareContainer();
        });
        shareEmail.addEventListener("click", () => {
          hideShareContainer();
        });
        commentElement.addEventListener("click", () => {
          hideShareContainer();
        });

        function hideShareContainer() {
          shareOptionsContainer.style.display = "none";
          videoContainer.classList.remove("SocialBackdropEnabled");
          overlayContainer.style.filter = "none";
          overlayContainer.style.pointerEvents = "all";
          imageOverlay.style.filter = "none";
          imageOverlay.style.pointerEvents = "all";
        }

        commentElement.addEventListener("click", () => {
          if (commentsContainer.style.display === "none") {
            commentsContainer.style.display = "flex";
            commentsContainer.style.direction = "row";
            const commentTextArea = document.getElementById("comment-input");
            const submitBtn = document.getElementById("submit-btn");
            const commentsBox = document.getElementById("comment-box");

            submitBtn.addEventListener("click", () => {
              const commentText = commentTextArea.value.trim();
              if (commentText) {
                addComment(commentText);
                commentTextArea.value = "";
              }
            });

            function addComment(text) {
              saveComment(text);
            }

            function saveComment(text) {
              let comments = JSON.parse(localStorage.getItem("comments")) || [];
              comments.unshift(text);
              localStorage.setItem("comments", JSON.stringify(comments));
              const comment = document.createElement("div");
              comment.className = "bx-comment";
              comment.textContent = text;
              commentBox.prepend(comment);
            }
          } else {
            commentsContainer.style.display = "none";
          }
        });

        loadComments();

        function loadComments() {
          let comments = JSON.parse(localStorage.getItem("comments")) || [];
          comments.forEach((commentText) => addlocalComments(commentText));
        }

        function addlocalComments(text) {
          const comment = document.createElement("div");
          comment.className = "bx-comment";
          comment.textContent = text;
          commentBox.prepend(comment);
        }

        closeSocial.addEventListener("click", () => {
          if (shareOptionsContainer.style.display === "none") {
            shareOptionsContainer.style.display = "flex";
            shareOptionsContainer.style.direction = "row";
            videoContainer.className = "SocialBackdropEnabled";
          } else {
            shareOptionsContainer.style.display = "none";
            videoContainer.classList.remove("SocialBackdropEnabled");
            overlayContainer.style.filter = "none";
            overlayContainer.style.pointerEvents = "all";
            imageOverlay.style.filter = "none";
            imageOverlay.style.pointerEvents = "all";
          }
        });

        closeComments.addEventListener("click", () => {
          if (commentsContainer.style.display === "none") {
            commentsContainer.style.display = "flex";
            commentsContainer.style.direction = "row";
          } else {
            commentsContainer.style.display = "none";
          }
        });

        // infoContainer.appendChild(viewsElement);
        // infoContainer.appendChild(likesElement);
        // infoContainer.appendChild(shareElement);

        if (_t._p.aesthetics.showSocialShare) {
          _t._p.aesthetics.views ? infoContainer.appendChild(viewsElement) : "";
          _t._p.aesthetics.share ? infoContainer.appendChild(shareElement) : "";
          _t._p.aesthetics.like ? infoContainer.appendChild(likesElement) : "";

          overlayContainer.appendChild(infoContainer);
        }

        function updateTitle() {
          const videoTitle = getCurrentVideoTitle();
          contentTitle.textContent = videoTitle;
        }

        tmsrv_player.on("playlistitem", updateTitle);

        updateTitle();

        if (loop) {
          tmsrv_player.playlist.repeat(true);
        }

        if (autoContinue) {
          tmsrv_player.playlist.autoadvance(0);
        }

        const autoSkipContentButton = document.createElement("button");
        autoSkipContentButton.style.display = "none";

        const skipContentButton = _t._u.D.createElement("button");
        skipContentButton.style.display = "none";

        const stayContentButton = _t._u.D.createElement("button");
        stayContentButton.style.display = "none";

        const muteIcon =
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAAAXNSR0IArs4c6QAAAvVJREFUSEvFl0moj1EYh5+LDNGNTClTwspCSSJjQjLPQ8iwYSGhxMJMGTJkgQUJEUWGREoolIWyUjaUCIlyDZmHfrf36HXu+b77ffcu7ln9+8553+e88/lX0ECrooG4pMCVwIeSF2oJfC4jE4O7AfeB1cDpAopaALuAt8BmO98aeF+brAc3AR4BvYHfwFTgUo6CocAJQJcVdJOd/QjsA7YB37PkY4uXAEfs8C9gHHA9EpaVO4Hl7rsH/7Hvj03+aQqeirGHfwHGAHdMeDBwHOgRKfNgXVw6tF4AknkWw7OyejFw1A5/AsYDU4AVGa7zYB2ZAxwDmgEPgIHATy+bV07e8tpyxYObWmxXAXtMUPEPyVf9yYMbm5W3zJ3aLwr3YFm6yHTfBIYDX4Fe5voaYCXSFcvoBcApu63crrjleSdOLum6CvQFHpqe/cDK4DqvbD2wxTaUmfMjeIh5yu0xWL1AcdVSVYy22m6TAisOG51Wwee5RuITLoanyqkT8Np0nDSBnsCTOMYxWPtqJHOBs87tKctT4OnAeWCAdUOpUGVcLALWGTWS2cC5nJinwGq7e4H2wBuTVTkeKAoOls80C1LZvgNY5/JDP9cAuyPwMuBwGXCwfAZwIeF2lcsE4AYQWqbOykvDgNsmMwS4WxYc4NPc8PAJJ7g6nODKjQ7AO2ApcMjAmlxVMXhD3F1SdWMx1+S6nGF5c0CNY6Tt6yL6rb7dJVVOs4AzGbD4sxJuojWJVMzX2gQbBNwz4a2AjKtevoE0srJRGRRZP4DJGXDtjbC+MAp4bi3zWwocvmnkdXXk7pad7RK3EWAScC3hdk21VvY91PQ/FUUfe22Bg4BKKl6CqyWGzI0Hi8Zi/1ioKDjIjbU52zFSFM9jP1hUXup+/+VPWbB4Kgm9qRY6eAzWVi68LuDA05NI47Jz9NjzzvB1rjdYHyvH3BlbJLP1ntYr41VODxB8O9APeJmX1UWA8Rllr7I4a9X4k1AfV9flgqXLqV6QlPBfLYO0H7wRPKQAAAAASUVORK5CYII=";
        const unmuteButton = document.createElement("button");
        unmuteButton.style.visibility = "hidden";
        let unmutedFlag = false;
        if (!muted) {
          unmuteButton.style.display = "none";
        }
        unmuteButton.textContent = "Click To Unmute";
        unmuteButton.style.position = "absolute";
        unmuteButton.classList.add("unmute-btn");
        unmuteButton.style.left = "10px";
        unmuteButton.style.top = "30px";

        unmuteButton.innerHTML =
          'Click To Unmute <img style="width:13px; height: 13px; background-color: white; border-radius:50px;"  src="' +
          muteIcon +
          '" alt="mute" />';

        let buttonsAdded = false;
        let stayTimerInterval;
        let userClickedStay = false;

        function hideButtons() {
          skipContentButton.style.display = "none";
          stayContentButton.style.display = "none";
        }

        function startStayTimer() {
          let stayCountdown =
            _t._p.aesthetics.timeToSkip - _t._p.aesthetics.skipTimer;

          stayTimerInterval = setInterval(function () {
            if (stayCountdown <= 0 && !userClickedStay) {
              clearInterval(stayTimerInterval);
              hideButtons();
              tmsrv_player.playlist.next();
            } else if (userClickedStay) {
              clearInterval(stayTimerInterval);
            } else {
              stayCountdown--;
            }
          }, 1e3);
        }

        const addControlButtonsToVideo = () => {
          skipContentButton.textContent = _t._p.aesthetics.skipText;
          skipContentButton.style.position = "absolute";
          skipContentButton.classList.add("skip-btn");
          skipContentButton.style.right = "10px";
          skipContentButton.style.borderRadius = "50px";
          skipContentButton.style.display = "none";

          stayContentButton.textContent = _t._p.aesthetics.autoSkipText;
          stayContentButton.style.position = "absolute";
          stayContentButton.classList.add("stay-btn");
          stayContentButton.style.right = "10px";
          stayContentButton.style.borderRadius = "50px";
          stayContentButton.style.display = "none"; // Initially hidden

          const skipButtonBottomPosition = "95px";
          const stayButtonBottomPosition = "55px";
          skipContentButton.style.bottom = skipButtonBottomPosition;
          stayContentButton.style.bottom = stayButtonBottomPosition;
          stayContentButton.style.transitionDuration = `${
            _t._p.aesthetics.timeToSkip - _t._p.aesthetics.skipTimer
          }s`;
          setTimeout(() => {
            stayContentButton.style.backgroundSize = "100% 100%";
            stayContentButton.style.color = "black";
          }, 100);

          skipContentButton.addEventListener("click", function () {
            hideButtons();
            tmsrv_player.playlist.next();
            // startFloating((isFromSkipButton = true));
          });

          stayContentButton.addEventListener("click", function () {
            userClickedStay = true;
            hideButtons();
          });

          skipContentButton.style.display = "block";
          stayContentButton.style.display = "block";

          if (_t._p.aesthetics.autoSkip) {
            startStayTimer();
          }
        };

        tmsrv_player.on("ads-ad-started", function () {
          imageOverlay.style.opacity = 0;
          overlayContainer.style.opacity = 0;
          videoElement.style.opacity = 0;
          hideButtons();
          clearInterval(stayTimerInterval);
          syncMuteStateWithIMA();
        });

        tmsrv_player.on("pause", function () {
          hideButtons();
          clearInterval(stayTimerInterval);
        });
        tmsrv_player.on("timeupdate", function () {
          const currentTime = Math.floor(tmsrv_player.currentTime());
          if (currentTime === skipTimer && !buttonsAdded) {
            stayContentButton.style.backgroundSize = "0% 100%";
            stayContentButton.style.color = "#676767";
          }
          if (
            currentTime === skipTimer &&
            !buttonsAdded &&
            skipButton &&
            !isAdPlaying
          ) {
            addControlButtonsToVideo();
            buttonsAdded = true;
          }
        });

        const imageOverlay = _t._u.D.createElement("div");
        imageOverlay.id = "bsrv-image-overlay";
        imageOverlay.classList.add("bsrv-overlay");
        if (
          _t._p.aesthetics.logoPosition === "top-left" &&
          _t._p.aesthetics.closeBtn_position !== "inner-left"
        ) {
          imageOverlay.style.left = "-3px";
          imageOverlay.style.top = "12px";
        } else if (_t._p.aesthetics.logoPosition === "top-right") {
          imageOverlay.style.right = "0px";
          imageOverlay.style.top = "12px";
        } else {
          imageOverlay.style.bottom = "38px";
        }

        const imageLink = _t._u.D.createElement("a");
        imageLink.href = _t._p.aesthetics.logoClickThroughURL;
        imageLink.title = _t._p.aesthetics.logoToolTip;
        imageLink.target = "_blank";

        const container = _t._u.D.createElement("div");
        container.id = "idandlogo";
        container.style.display = "flex";
        container.style.alignItems = "flex-start";
        container.style.paddingLeft = "4px";
        container.style.paddingRight = "5px";
        container.style.paddingTop = "0px";

        const textElement = _t._u.D.createElement("span");
        textElement.textContent = _t._p.aesthetics.logoText;
        textElement.style.visibility = "visible";
        textElement.style.opacity = 0;
        textElement.style.color = "white";
        textElement.style.fontSize = _t._p.aesthetics.logoTextFontSize;
        textElement.style.fontWeight = "400";
        width < 765 || playerWidth < 640
          ? (textElement.style.fontSize = "8px")
          : (textElement.style.fontSize =
              _t._p.aesthetics.logoTextFontSize + "px");

        textElement.classList.add("animated-text");
        textElement.classList.add("reveal-text");

        const logoDiv = _t._u.D.createElement("div");
        logoDiv.style.display = "flex";
        logoDiv.style.alignItems = "center";

        const imageElement = _t._u.D.createElement("img");

        if (_t._p.aesthetics.logoURL.length > 0) {
          imageElement.src = _t._p.aesthetics.logoURL;
        } else {
          imageElement.src =
            "data:image/png;base64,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";
        }
        imageElement.style.height = _t._p.aesthetics.logoHeight + "px";
        imageElement.style.width = _t._p.aesthetics.logoWidth + "px";

        if (_t._p.aesthetics.logoPosition !== "top-right") {
          container.style.flexDirection = "row-reverse";
          container.style.alignItems = "center";
          textElement.style.marginLeft = "5px";
        } else {
          textElement.style.marginRight = "5px";
        }

        logoDiv.appendChild(imageElement);

        container.appendChild(textElement);
        container.appendChild(logoDiv);

        imageLink.appendChild(container);
        imageOverlay.appendChild(imageLink);

        const closeButton = _t._u.D.createElement("button");
        closeButton.id = "close-button";
        closeButton.classList.add("close-button");
        if (_t._p.aesthetics.closeBtn_position === "outer-left") {
          closeButton.style.left = "-1.55px";
        } else if (_t._p.aesthetics.closeBtn_position === "outer-right") {
          closeButton.style.right = "-1.5px";
        } else if (_t._p.aesthetics.closeBtn_position === "inner-right") {
          closeButton.style.right = "-1.5px";
          closeButton.style.top = "10px";
        } else if (_t._p.aesthetics.closeBtn_position === "inner-left") {
          closeButton.style.left = "-1.5px";
          closeButton.style.top = "10px";
        }

        if (playerState !== "inRead") {
          closeButton.style.display = "none";
        }

        const closeImg = _t._u.D.createElement("img");
        closeImg.src =
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAACXBIWXMAAA7DAAAOwwHHb6hkAAAAGXRFWHRTb2Z0d2FyZQB3d3cuaW5rc2NhcGUub3Jnm+48GgAAIABJREFUeJzt3XmYVfWd7/s3BTLIPMRoUFOgCBQGB2ILCEGUjraJEyqDICR4xJs4drr7nhMTTW5iP92n07dtDXZujMEjgjKIsxgNiROgGBxABpGhUGNaUWZlkqq6fyzLlFgFtXftvX9reL+epx5Aau/1Aav4ftZvTSBJkiRJktKvWegAKqo2QNc6H4d++t8A2gMtiL4GOgVJJymkrUANsA/Y8el/2wXsBDbV+dgVJJ2KzgKQXB2A8k8/enz6UQ4cBXyJvw58SWqKj4mKwAfAn4FKYMN+P+5o4LWKMQtA/B0CHAdUAP2AAZ/+vGfIUJJUxxZgJfAysKLOz109iDELQPyUA6cBgz/9sYKoBEhSknxCVAQWAC98+uNbQRPpcywA4R0HnAUMJRr4XwkbR5KK5l1gIfA88Dtgbdg42WYBKL02RIN+BHAu0R6+JGXRemD+px+/w3MJSsoCUBpdgAuAS4DTgdZB00hS/OwGngbmAA8RnVegIrIAFE9H4Hyiof9NoGXYOJKUGFXAi8A0YBawLWycdLIAFFYZ0fH8K4BzgFZh40hS4u0GHgfuBJ4CqsPGSQ8LQGF8BbgMuJLoenxJUuG9C0wH/j+iexCoCSwA+WsGnA1c9emPzcPGkaTMqAKeAG4HniS6o6FyZAHIXUtgDPBPwPGBs0hS1q0hKgJ34I2HcmIBaLyOwHeIBn/3sFEkSfvZCPwK+CXRrYt1EBaAg+sK/CNwDdA2cBZJ0oF9BNwG/L/A5sBZYs0C0LD2wPeB/4VPy5OkpPmI6NDAvxI9+VD7sQB8UTvgOuAfgM6Bs0iSmmYz8O9EqwIfB84SKxaAv2oGXEz0hXJ04CySpML6C/D/EN1PwHsJYAGodQrwn0RP4JMkpdcS4HqihxJlWlnoAIEdCcwAFuPwl6Qs+DrR0winkfErurJ685pmwGTgYaIvBldCJCk7mgEnEN29tQp4gQzeTCiLg68X0Q0jTg+cQ5IUD4uInuGyMnSQUsrSCsAhRDfxmQ0cGziLJCk+jiJaFW5LdHigKmyc0sjKCkB/omP93rpXknQgy4BxwPLQQYot7SsAtcf655Dxkz0kSY3yZWASsI+UnxuQ5hWALwNTgXNCB5EkJdJ8YCLRPQRSJ62XAZ5PtHzj8Jck5WsE8Brw7dBBiiFthwCaAz8B/gsf3CNJarq2wFigDfA0KTokkKZDAF2Be4Fvhg4iSUqlp4ExRI8eTry0FICTgLlAj9BBJEmp9g5wEfCn0EGaKg3nAEwguomDw1+SVGxHAc8Cl4YO0lRJPgegGfBT4Baim/xIklQKhwAjiebQs4Gz5C2pBaAlcBdwLek5jCFJSo5mRLeULwfmkcC7ByZxeHYmOt4/PHQQSZKAPxKdF7A1dJBcJK0AHAU8CfQNHUSSpDqWA2cD74YO0lhJKgDlRHdlOiZwDkmS6vMWcCawLnSQxkjKVQB9iJ7Q5PCXJMXVV4lmVSIePJeEAtCP6PjKkaGDSJJ0EEcAfwBODB3kYOJeAP6GqE0dETqIJEmNdBhRCTgldJADifM5AP2JbrvYJXQQSZLysA04A3gldJD6xLUAHEd0c4XDQweRJKkJPgCGAatCB9lfHAvA0UTL/keHDiJJUgG8CwwFKkMHqStu5wAcCTyDw1+SlB7dieFsi9MKQGdgId7kp6g6duxIp06daN68Oc2aNaNTp06hI0kKZOvWrdTU1FBVVcWWLVvYvn176EhptxwYQnRuQHBxKQAtgd/h7X2bpHPnzvTr14+ePXtSXl5OeXk5PXr04Etf+hJdu3ala9euHHKIz02SVL9PPvmETZs2sWnTJjZu3MiGDRvYsGEDlZWVrF+/nhUrVrB1a6LudhtH84FzgE9CB4lDAWgG3A1cFjpIknTr1o3BgwczcOBA+vfvz9e+9jWOPjpWq0uSUujtt99m2bJlLFu2jMWLF7No0SI+/PDD0LGS5i5gUugQcSgAPwV+EjpE3HXt2pVvfvObjBgxgsGDB9OnT5/QkSSJmpoaVq9ezcKFC5k/fz5PPfUUmzdvDh0rCW4Ebg4ZIHQBmAD8nxjkiKXjjz+ekSNH8nd/93eccsopNG+e1Kc3S8qKqqoqXnrpJebNm8eDDz7IihUrQkeKqxpgPHBvqAAhB+8AYAHQOmCG2OnTpw+jR49m1KhRVFRUhI4jSU2yYsUKZs2axezZs1m9enXoOHGzCxgMvBZi46EKQBdgCdAj0PZjpXXr1px77rlMnjyZM888k2bNXBCRlD4vv/wyd9xxBzNmzODjjz8OHScu3gK+DpT8RIoQk6Y50Rn/IwJsO1Z69erFddddx/jx4+nYsWPoOJJUEtu2beOee+7h1ltvZe3ataHjxMETwLeB6lJuNEQB+FfgfwbYbmwMGDCAa6+9lnHjxnlcX1JmVVdX8/jjj3Pbbbcxf/780HFC+zlwUyk3WOoCcD7wYIDtxsIZZ5zBz372M0477bTQUSQpVp5//nluuukmnnnmmdBRQqkGzgXmlWqDpRzEXwaWET0mMVMGDRrEz3/+c84888zQUSQp1hYsWMCNN96Y1SLwAdGTcN8rxcZK9SyAZsBUMjb8jz32WGbPns2iRYsc/pLUCEOGDOHpp5/mkUce4Zhjjgkdp9S+RAkvjS/VAei/B64u0baCa9u2LTfccAP33nsvJ5xwQug4kpQ4vXv35nvf+x5du3Zl0aJF7NmzJ3SkUjmW6IqAl4q9oVK0jP5Ef5BWJdhWcCNHjmTKlCkcccQRoaNIUiq8++67XHXVVTz88MOho5TKLuAUoKh3USr2IYCWwHQyMPyPOOII5s6dy9y5cx3+klRA3bt356GHHmL27NkcfvjhoeOUQhtgBlDUp7cV+xDAj4HRRd5GcJdeeinz5s3jpJNOCh1FklKrX79+XH755bz11lssX748dJxiOxzYCzxXrA0U8xBAH+BVUnyr3w4dOvCLX/yCyZMnh44iSZkyZ84cJk+enPbHE+8BTgZWFuPNi1UAyoDnie5xnEqDBg3i3nvvpby8PHQUScqk9evXM3bsWF56qejny4X0PHA6RbhLYLEOAVwNpHa3ePLkycyePZuuXbuGjiJJmdW5c2cmTJjA9u3bWbx4ceg4xfJVovsCLCn0GxdjBeBIouWK9kV476DatGnDr371KyZOnBg6iiSpjqlTp3LVVVexe/fu0FGKYRvQF/jvQr5pMQrADODSIrxvUIcffjiPPPIIp5xySugokqR6LF68mPPOO4+NGzeGjlIMdwPfKeQbFroADAIWFuF9g6qoqODxxx/3eL8kxVxlZSXf+ta3WLVqVegohVYDDKSANwgq5H0AyoD/JGXDf/jw4SxcuNDhL0kJ0KNHDxYuXMiwYcNCRym0ZsAtFHDGFrIAXAb8TQHfL7hvfetbzJs3j06dOoWOIklqpM6dO/Pkk09ywQUXhI5SaIOBMYV6s0I1iXbAauArBXq/4EaNGsX06dM55JCi3ohJklQke/fuZfz48cyZMyd0lEJ6h+g+Ozub+kaFugzwn4DzC/RewU2YMIFp06bRokWL0FEkSXlq3rw5I0eOpLKykmXLloWOUygdge1E59s1SSFWADoC64EuBXiv4EaOHMmsWbMc/pKUElVVVYwfP56ZM2eGjlIom4AewI6mvEkhVgBuAM4uwPsEd9ZZZ3H//ffTsmXL0FEkSQVSVlbG+eefz6uvvsqbb74ZOk4hHEp0CKBJzwlo6gpAV6K9/w5NfJ/ghg8fzrx582jdOrWPLpCkTNu9ezdnn302zz77bOgohbCVaBUg74chNPUqgH8iBcO/b9++zJ071+EvSSnWunVrHn74YY4//vjQUQqhE/CDprxBU1YAugJvAW2bEiC0ww8/nBdeeMHr/CUpIyorKxk0aBDvv/9+6ChNtZ3oWQF5rQI0ZQXg/yLhw79NmzY88sgjDn9JypAePXrw8MMPp2HVtwNwZb4vzrcAtAKuynejcTFlyhTv7S9JGXTqqadyxx13hI5RCNcCeZ25nu9VAN8BxuX52li46qqr+NGPfhQ6hiQpkBNOOIH33nuPl19+OXSUpmgPrAOW5vrCfM4BaAa8DvTL47WxMGjQIJ555hkv95OkjNuzZw/Dhg1j8eLFoaM0xevACUQPDGq0fArA3wHz8nhdLHTs2JHXXnvN4/6SJADWr1/PSSedxPbt20NHaYqzgSdzeUE+5wBcncdrYuP22293+EuSPtOzZ09++ctfho7RVN/P9QW5rgAcCWygcM8QKKlLLrmE2bNnh44hSYqhSy+9lPvuuy90jHztA8qBdxv7glxXAC4nocP/iCOOSMsZn5KkIrj99ts5/PDDQ8fIVwvgu7m8IJcCUJbrm8fJlClT6NSpU+gYkqSY6ty5M7feemvoGE0xiRzmei4F4GyiOw4lzkUXXcTIkSNDx5AkxdyoUaO44IILQsfIVw/gzMZ+ci7nADwAXJhznMA6dOjAG2+8wRFHHBE6iiQpAd5991369OnDRx99FDpKPuYAoxrziY1dAegEnJN3nIBuvPFGh78kqdG6d+/ODTfcEDpGvs6lkQ/pa+wKwHeAu/JNE8oxxxzDihUraNWqVegokqQE2bt3L/369WPt2rWho+RjPDDjYJ/U2BWARi0nxM1//Md/OPwlSTlr2bIl//qv/xo6Rr4aNbMbswLQBfhv8nzYQChDhgzh+eefDx1DkpRggwcP5oUXXggdI1d7gC8D2w70SY1ZAbiQhA1/gJ/97GehI0iSEi6hs6QVcP7BPqkxBeDipmcprTPOOIPhw4eHjiFJSrgRI0YwbNiw0DHyccnBPuFghwDaAh8CrQsSp0QWLFjAaaedFjqGJCkFnn32WU4//fTQMXK1C+j66Y/1OtgKwHASNvyHDh3q8JckFcywYcMYNGhQ6Bi5agN840CfcLACcHbhspTGP/zDP4SOIElKmYTOlgPO8IMdAlgLHFO4LMXVq1cv3njjDcrK8nnKsSRJ9auurqZ3795Juy/AaqBPQ795oEl5HAka/gDXXXedw1+SVHBlZWVce+21oWPkqjfQs6HfPNAKwDXAbQWPUySHHnoof/nLX+jYsWPoKJKkFNq6dStf+cpX2LWrwfPq4uj7wK/q+40D7S4f8OSBuBk9erTDX5JUNJ06deLiixN3ZXyDs/xABSBRpzxeccUVoSNIklIugbNmaEO/0dAhgHKgsihRiqBPnz6sWrUqdAxJUgYcd9xxrFmzJnSMXBwNvLP/f2xoBWBIcbMU1pgxY0JHkCRlxKhRiXs+Xr03x2moACTqTjqXXHLQOx5KklQQaS8AiTn+f/zxx1NRURE6hiQpI/r370+fPg1eXh9HjS4ArYDETNSRI0eGjiBJypiEzZ5+1PNU3/oKQAVwSNHjFMg555wTOoIkKWPOPjtRd8pvSXRToM+prwD0L36WwujSpQtf//rXQ8eQJGXMoEGD6NSpU+gYufjCbK+vAHytBEEK4qyzzqJ58+ahY0iSMqZFixaMGDEidIxcfGG2J7oAJOwvX5KUIgmbQY1aAUjMIYAhQxJ1uwJJUookbAZ9Yed+/zsBtge2lyZL03Tr1o2NGzfSrNnBnmgsSVLh1dTU0K1bNzZv3hw6SmO1Bz6q/cX+KwANPjYwbk477TSHvyQpmGbNmjF48ODQMXLx1bq/2L8AlJcuR9OceuqpoSNIkjJu4MCBoSPkokfdX+xfAHqQECeccELoCJKkjPva1xJz3jzst5Of2BWA/v0Tc66iJCmlEjaLyuv+IpEFoEuXLhx55JGhY0iSMu6rX/1qkm4IdMBDAEeVMEjefPiPJCkOmjVrRt++fUPHaKyj6/5i/wLwpRIGyVvPnom5WEGSlHI9eiTm9LludX+xfwHoRgIk6C9bkpRyCZpJDRaANp9+xN5Xv/rVg3+SJEklUF5eHjpCY7UDWtX+om4B6Fr6LPlJ0F+2JCnlErQCAHVmfd0CkIjlf4Avf/nLoSNIkgTAYYcdFjpCLuotAF0CBMlLly6JiSpJSrmuXROzgA4NFIC2AYLkrFmzZkn7y5YkpVi3bt2S9GyaQ2t/UrcAtAwQJGcdOnTgkEMOCR1DkiQAWrZsSbt27ULHaKx6TwJsVc8nxk779u1DR5Ak6XMSVAA+29lP3ApAy5aJiClJypBWrRKxDw0NrAAkYrJaACRJcZOg2ZTcFYAEtSxJUkYkaDbVuwLQIkCQnLVokYiYkqQMSdAKwGdn0dctAIm5hkGSJOXls1m//8OAJElSBlgAJEnKIAuAJEkZZAGQJCmDLACSJGWQBUCSpAyyAEiSlEEWAEmSMsgCIElSBlkAJEnKIAuAJEkZZAGQJCmDLACSJGWQBUCSpAyyAEiSlEEWAEmSMsgCIElSBlkAJEnKIAuAJEkZZAGQJCmDLACSJGWQBUCSpAyyAEiSlEEWAEmSMsgCIElSBlkAJEnKIAuAJEkZZAGQJCmDLACSJGVQi9ABpHx98skn/OlPf2Lx4sW8+eabbNiwgY8//pidO3fSqVMnOnToQK9evaioqGDo0KH07NkzdGQlwNtvv83zzz/PypUrqays5IMPPmD37t20bt2adu3aUV5eznHHHcfAgQPp378/zZs3Dx1ZyosFQIlSXV3NE088wfTp03n00Uf5+OOPG/3anj17MmbMGCZOnMhxxx1XxJRKmrVr1zJt2jRmzpzJmjVrGv26zp07c+GFFzJ+/HiGDx9exIRScf09UBP3jwEDBtQoe6qqqmruuuuumt69ezf5a6isrKxm5MiRNUuXLg39x1JgS5curbnoootqysrKmvx1deKJJ9bMnj27prq6OvQfSwEMGDAg+Hxs5Mff1w59zwFQ7L3yyisMHDiQ7373u6xevbrJ71ddXc0DDzzAySefzDXXXMOOHTsKkFJJsmPHDq655hoGDBjA3Llzqa6ubvJ7vvbaa4waNYrhw4ezcuXKAqSUissCoNiqqanhlltuYdCgQfzpT38q+PtXVVUxZcoUBgwYwCuvvFLw91c8vfLKKwwYMIApU6awb9++gr//s88+yymnnMJvfvObgr+3VEgWAMVSVVUVV155JT/4wQ/Yu3dvUbe1Zs0aBg8ezP3331/U7Si8Rx99lCFDhuR0nD8fO3fuZPLkyVx99dUFWV2QisECoNjZt28fF198cUn3oPbs2cPYsWOZNm1aybap0po2bRojR45k165dJdvm7bffzmWXXWYJUCxZABQrNTU1XHnllTz00EMl3/a+ffv47ne/y913313ybau4Zs6cyaRJk4qy5H8w9957L1dffXXJtysdjAVAsXLLLbcwderUYNuvrq5m0qRJloAUmTlzJuPHj6eqqipYhl/96lfceeedwbYv1ccCoNh45ZVX+OEPfxg6hiUgRe6++27GjRsXdPjXuvbaa706QLFiAVAsVFdX8/3vf7/oJ/w1liUg+WbOnMnll18em+Pvu3bt4sorr6SmpiZ0FAmwACgmpk2bxuLFi0PH+BxLQHLFac+/rgULFjB37tzQMSTAAqAYqK6u5t/+7d9Cx6iXJSB54rbnv7+bb77ZVQDFggVAwT3xxBOsWrUqdIwGWQKSI657/nUtXbqUp59+OnQMyQKg8KZPnx46wkFZAuIv7nv+dc2YMSN0BMkCoLD27t3Lo48+GjpGo1gC4isJe/51PfTQQ4koKko3C4CCWrJkSU6P9A3NEhA/Sdrzr7V582aWLVsWOoYyzgKgoOJ25n9jWALiI2l7/nW98MILoSMo4ywACurNN98MHSEvloDwkrjnX9fatWtDR1DGWQAU1FtvvRU6Qt4sAeEkec+/1oYNG0JHUMZZABTUjh07QkdoEktA6SV9z79W0r/2lXwWAAUVl1v/NoUloHTSsOdfa/fu3aEjKOMsAAqqbdu2oSMUhCWg+NKy51+rXbt2oSMo4ywACqpz586hIxSMJaB40rTnXytNX/tKJguAgjr22GNDRygoS0DhpW3Pv1bavvaVPBYABdWvX7/QEQrOElA4adzzr9W3b9/QEZRxFgAFNWTIkNARisIS0HRp3fOvNXTo0NARlHEWAAXVs2dPevbsGTpGUVgC8pfmPX+I9v67d+8eOoYyzgKg4MaOHRs6QtFYAnKX9j1/gDFjxoSOIFkAFN6ECRMoK0vvl6IloPHSvucP0Lx5c8aPHx86hmQBUHjHHXccF1xwQegYRWUJOLgs7PkDXHLJJak97KVksQAoFn7yk5/QvHnz0DGKyhLQsCzs+QMccsgh3HjjjaFjSIAFQDHRv39/vve974WOUXSWgC+6++67mTRpUur3/AGuuuoqKioqQseQAAuAYuRf/uVf6N27d+gYRWcJ+KusLPsD9OrVi5/97GehY0ifsQAoNtq1a8e9995LmzZtQkcpOktAdpb9AQ499FDmzJlD+/btQ0eRPmMBUKycfPLJzJ49mxYtWoSOUnRZLgFZ2vNv3rw5M2bM4IQTTggdRfocC4Bi59vf/ja//e1vU31pYK0sloAs7fmXlZUxderU1F/lomRK/7+wSqQJEyYwY8aM1F8ZANkqAVna868d/hMmTAgdRaqXBUCxNWbMGKZPn24JSImZM2cyfvz4TO35T5w4MXQUqUEWAMWaJSAdHP5S/FgAFHuWgGRz+EvxZAFQIlgCksnhL8WXBUCJYQlIFoe/FG8WACWKJSAZHP5S/FkAlDiWgHhz+EvJYAFQIlkC4snhLyWHBUCJZQmIF4e/lCwWACWaJSAeHP5S8lgAlHiWgLAc/lIyWQCUCpaAMBz+UnJZAJQaloDScvhLyWYBUKpYAkrD4S8lnwVAqWMJKC6Hv5QOFgClkiWgOBz+UnpYAJRaloDCcvhL6WIBUKpZAgrD4S+ljwVAqWcJaBqHv5ROFgBlgiUgPw5/Kb0sAMoMS0BuHP5SulkAlCmWgMZx+EvpZwFQ5lgCDszhL2WDBUCZZAmon8Nfyg4LgDLLEvB5Dn8pWywAyjRLQMThL2WPBUCZl/US4PCXsqlF6ABSHIwZMwYgE4OwtgQAtGrVKhN/ZnD4S/uzAEifGjNmDHv27GHSpElUV1eHjlNUdUtA2v+s4PCX6uMhAKmOiRMnMmPGjMwcDnD4S9llAZD2k6VzAtLO4S81zAIg1cMSkHwOf+nALABSAywByeXwlw7OAiAdgCUgeRz+UuNYAKSDsAQkh8NfajwLgNQIloD4c/hLubEASI1kCYgvh7+UOwuAlANLQPw4/KX8WACkHFkC4sPhL+XPAiDlwRIQnsNfahoLgJQnS0A4Dn+p6SwAUhNYAkrP4S8VhgVAaiJLQOk4/KXCsQBIBWAJKD6Hv1RYFgCpQCwBxePwlwrPAiAVkCWg8Bz+UnFYAKQCswQUjsNfKh4LgFQEloCmc/hLxWUBkIrEEpA/h79UfBYAqYgsAblz+EulYQGQiswS0HgOf6l0LABSCVgCDs7hL5WWBUAqEUtAwxz+UulZAKQSsgR8kcNfCsMCIJWYJeCvHP5SOBYAKQBLgMNfCs0CIAWS5RLg8JfCswBIAWWxBDj8pXiwAEiSlEEWACmgmTNnMn78eKqqqkJHKZnq6momTZrE3XffHTqKlGkWACmQLA7/WpYAKTwLgBRAlod/LUuAFJYFQCoxh/9fWQKkcCwAUgk5/L/IEiCFYQGQSsTh3zBLgFR6FgCpBBz+B2cJkErLAiAVmcO/8SwBUulYAKQicvjnzhIglYYFQCoSh3/+LAFS8VkApCJw+DedJUAqLguAVGAO/8KxBEjFYwGQCsjhX3iWAKk4LABSgTj8i8cSIBWeBUAqAId/8VkCpMKyAEhN5PAvHUuAVDgWAKkJHP6lZwmQCsMCIOXJ4R+OJUBqOguAlAeHf3iWAKlpLABSjhz+8WEJkPJnAZBy4PCPH0uAlB8LgNRIDv/4sgRIubMASI3g8I8/S4CUGwuAdBAO/+SwBEiNZwGQDsDhnzyWAKlxLABSAxz+yWUJkA7OAiDVw+GffJYA6cAsANJ+HP7pYQmQGmYBkOq4++67GTduXCaGf1lZGWVl6f8nwBIg1S/93/1SI82cOZPLL7+c6urq0FGKrqysjKlTpzJjxgyaN28eOk7RWQKkL2oROoAUB1la9q8d/hMnTvzsv2Xhz15bAoDP/dmlrHIFQJmX9eE/ZswYpk+f7kqAlDEWAGVa1od/LUuAlD0WAGWWw//zLAFStlgAlEkO//pZAqTssAAocxz+B2YJkLLBAqBMcfg3jiVASj8LgDLD4Z8bS4CUbhYAZYLDPz+WACm9LABKPYd/01gCpHSyACjVHP6FYQmQ0scCoNRy+BeWJUBKFwuAUsnhXxyWACk9LABKHYd/cVkCpHSwAChVHP6lYQmQks8CoNRw+JeWJUBKNguAUsHhH4YlQEouC4ASz+EfliVASiYLgBLN4R8PlgApeSwASiyHf7xYAqRksQAokRz+8WQJkJLDAqDEcfjHmyVASgYLgBLF4Z8MlgAp/iwASgyHf7JYAqR4swAoERz+yWQJkOLLAqDYc/gnmyVAiicLgGLN4Z8OlgApfiwAii2Hf7pYAqR4sQAolqZNm8a4ceMc/ikzZswYfvvb31JWlv5/empLwLRp00JHkeqV/u9CJc6jjz7K5ZdfTnV1degoRZel4V9r4sSJzJgxI1MrAQ888EDoKNIXWAAUK6+88gqjR49m3759oaMUXRaHf60srQRUVVUxfvx4XnvttdBRpM9J/3efEmPHjh2MGTOGXbt2hY5SdFke/rUmTpzI1KlTM1ECdu3axejRo9mxY0foKNJn0v+dp8T48Y9/zJo1a0LHKDqH/19l6XDAm2++yU033RQ6hvQZC4Bi4fXXX+e//uu/QscoOof/F2XpcMCUKVNYvnx56BgSYAFQTPz85z9P/XF/h3/DsrISsG/fPm6++ebQMSTAAqAYWLduXerPknb4H1xWVgLuv/9+1q1bFzqGZAFQeNOmTUv19f4O/8bLwkpAVVUV99xzT+gYkgVA4d2GePnAAAAXD0lEQVR3332hIxSNwz93WVgJmDlzZugIkgVAYb3zzjupPfPf4Z+/tK8ErF69mrfffjt0DGWcBUBBPffcc6EjFIXDv+nSvhLw/PPPh46gjEvnd5YSY+XKlaEjFJzDv3DSvBKwatWq0BGUcRYABZW2s6Ed/oWX1pWAtWvXho6gjEvXd5QSZ8uWLaEjFIzDv3jSuBKQpq99JZMFQEHt3LkzdISCcPgXX9pWAj766KPQEZRx6fhOUmK1atUqdIQmc/iXTppWAlq3bh06gjLOAqCg2rdvHzpCkzj8Sy8tKwFJ/9pX8iX7O0iJd/TRR4eOkDeHfzhpWAkoLy8PHUEZZwFQUH369AkdIS8O//CSvhLQu3fv0BGUccn8zlFqnHrqqaEj5MzhHx9JXgkYNGhQ6AjKOAuAgjrxxBPp3Llz6BiN5vCPnySuBHTp0oX+/fuHjqGMS853jFKprKyMCy+8MHSMRnH4x1fSVgIuvPDCRBUWpZNfgQpu/PjxoSMclMM//pK0EpCEr3mlX/y/U5R6w4cP5+STTw4do0EO/+RIwkrAiSeeyLBhw0LHkCwAiocf/vCHoSPUy+GfPHFfCbjxxhtp1qxZ6BiSBUDxcPHFFzN8+PDQMT7H4Z9ccV0JGDp0aGLOeVH6WQAUG1OmTKFNmzahYwAO/zSI20rAoYceyq9//Wv3/hUb8fjOkICKigpuvfXW0DEc/ikSp5WAX/7yl/Tt2zd0DOkzFgDFyhVXXMHVV18dbPsO//SJw0rAtddey6RJk4JtX6qPBUCxc+utt3LppZeWfLstWrTgrrvucvin0MSJE7nrrrto0aJFybc9btw4brnllpJvVzoYC4Bip6ysjOnTp/OP//iPJdvmoYceyoMPPsiECRNKtk2V1oQJE3jggQdKep7JVVddxbRp02JzHoJUl1+ViqVmzZrxi1/8grvvvpu2bdsWdVu9e/dm4cKFfPvb3y7qdhTeueeey8KFC+nVq1dRt9O6dWv+8z//kylTpjj8FVt+ZSrWJkyYwEsvvVSUG6e0aNGC66+/niVLlnDiiScW/P0VTyeddBJLlizhmmuuKcrJgd/4xjdYsmQJ1113XcHfWyokC4Bir6KigmeeeYY5c+YUZFA3b96c0aNHs3TpUm655RbatWtXgJRKkg4dOnDbbbfxyiuvcNFFFxVkL71///7MmjWLZ555hn79+hUgpVRcFgAlxsUXX8yrr77KH//4RyZNmkSXLl1yen3fvn356U9/yptvvsnMmTOpqKgoUlIlRf/+/bn//vtZtWoVP/7xjznmmGNyen2nTp2YOHEiv//973nttdcYNWqU1/krMep+pf498B+hgjTWgAEDWLJkSegYioHq6mqWLVvGCy+8wJo1a3j77bfZtm0bn3zyCa1bt6Zbt2707NmTiooKhg4dSvfu3UNHVgJUVlby3HPPsWrVKtasWcP27dvZsmULbdu2pV27dpSXl9OnTx8GDhzIySefHIt7DCi8r3/967z88suhYzTGD4BbAEp/TYxUIGVlZZx44okev1dB9ejRgx49eoSOIRWdhwAkScogC4AkSRlkAZAkKYMsAJIkZZAFQJKkDLIASJKUQRYASZIyyAIgSVIGWQAkScogC4AkSRlkAZAkKYMsAJIkZZAFQJKkDLIASJKUQRYASZIyyAIgSVIGWQAkScogC4AkSRlkAZAkKYMsAJIkZZAFQJKkDLIASJKUQRYASZIyyAIgSVIGWQAkScogC4AkSRlkAZAkKYMsAJIkZZAFQJKkDKpbAGqCpZAkSaXw2ayvWwD2BQiSs337EhFTkpQhe/fuDR2hsT6p/UndApCI9Hv27AkdQZKkz0nQbPosaOIKQIJaliQpIxI0mz4LagGQJKmJkr4CkIj0O3bsCB1BkqTP+eijj0JHaKzkrgBs27bNVQBJUmzs2bMnSTun9a4AfBwgSF42b94cOoIkSQBs2rQpdIRc7Kz9Sd0CkJg/QcL+siVJKfbhhx+GjpCLz8ImsgC8//77oSNIkgTAxo0bQ0fIxWdL6HULQGIqzFtvvRU6giRJAGzYsCF0hFzUuwKwm4ScB5Cwv2xJUoolaCZtp4GrACAhhwES9JctSUq5ysrK0BEa63Mzfv8CkIjDAOvXrw8dQZIkID0F4J0SBsnb8uXLqanx4YWSpLBqampYsWJF6BiN9XbdX+xfABJRY7Zu3co77ySiq0iSUmzDhg1s3749dIzG+tyM378AbChdjqZZtmxZ6AiSpIxL2CzaUPcXiVwBgMT9pUuSUuj1118PHSEXG+r+IrErAIsXLw4dQZKUcS+88ELoCLn43Bn0zfb7zfZE1wnGXrdu3di4cSPNmu3/R5Akqfhqamro1q1bkp5P04469/vZfwVgB/DfJY2Tpw8//JDVq1eHjiFJyqjly5cnafi/w343+9u/AAAk5uD6woULQ0eQJGVUwmbQF05WSHQBmD9/fugIkqSM+v3vfx86Qi6W7v8f6isAiTml8cknn6Sqqip0DElSxuzbt48//OEPoWPkIl0rAFu2bOGll14KHUOSlDGLFi1i27ZtoWPkolEF4A3gk+JnKYwnnngidARJUsb87ne/Cx0hF3uBL5w1X18B2AMk5sbGDzzwQOgIkqSMSdjsWU49O/b1FQCARcXNUjgrVqxI0oMYJEkJ99prryXtMvR6L1doqAAk6tqGWbNmhY4gScqIBM6cemd6Q7fRKydBzwXo3bs3b7zxRugYkqSUq6mpoVevXqxbty50lFwcTXQjoM9paAVgA/DnYqYppNWrV7NoUWKOWkiSEuq5555L2vB/i3qGPzRcACBB5wEA/OY3vwkdQZKUcnfeeWfoCLlq8JD+gQrA80UIUjSzZ89m69atoWNIklJqy5YtzJ07N3SMXDU4yw9UAJ4sQpCi2blzJ9OnTw8dQ5KUUvfccw+7du0KHSNXDc7ygz1Ldw1wbGGzFE/Pnj158803ad68eegokqQUqaqqonfv3kk7/v8G0Leh3zzQCgBAom51tH79eh5++OHQMSRJKTN37tykDX+AA94qN1UFAOB//+//HTqCJCllbrnlltAR8nHAGX6wQwCHApuA1gWLUwLPPfccQ4cODR1DkpQCTz/9NGeccUboGLnaCXQFdjf0CQdbAdgJPF3IRKVw0003hY4gSUqJhM6UP3CA4Q8HLwAAcwqTpXSeeeYZ/vjHP4aOIUlKuKeeeooFCxaEjpGP2Qf7hIMdAgDoDLwHtGxynBIaPHgwCxcm6pEGkqSYGThwIIsXLw4dI1e7gS8D2w/0SY1ZAdgCPFWIRKW0aNGipD2uUZIUI7Nnz07i8Ifo7P8DDn9o3AoAwGXAtCbFCaBHjx6sXLmS1q0TdQ6jJCmwXbt2UVFRwYYNG0JHycdYYObBPqkxKwAADwGJu/1RZWVlUi/dkCQF9O///u9JHf47gcca84mNXQEAuB+4KK84AbVv355Vq1bRvXv30FEkSQnwzjvv0LdvXz7++OPQUfIxCxjTmE9s7AoAQOIegQSwY8cOrrzyytAxJEkJcfXVVyd1+AM0+tG4uRSAp4ieK5w4jz/+OPfff3/oGJKkmJs5cyaPPPJI6Bj5qiSHe/fkUgCqgd/mHCcmrrnmGrZs2RI6hiQppjZv3sz1118fOkZT/JZoVjdKLgUA4C6gKsfXxMJ7773H5MmTQ8eQJMXUVVddxfvvvx86Rr72Ec3oRsu1APyZBD4gqNb999/PtGmJu5pRklRkd911FzNnHvTKuTh7HPhLLi/I5SqAWmdzkEcMxlmHDh149dVX6dmzZ+gokqQYWLt2LSeddBIfffRR6ChNcRY53rQv1xUAgCeB5Xm8Lha2b9/O2LFj2bNnT+gokqTAdu/ezdixY5M+/JcBv8/1Rc3z3Nhu4Pw8Xxvcu+++y8aNGzn33HNDR5EkBfS9732Pxx5r1H1z4uyfgKW5viifQwAQPRhoA3BEnq+PhTvvvJPLL788dAxJUgC/+c1v0nBy+LtAT2Bvri/MdwWgCmgFnJnn62Phqaee4m//9m858sgjQ0eRJJXQCy+8wOjRo6mqSuSFbXXdDDyfzwvzXQEA6EJ0Y6B2TXiP4A477DBefPFFevToETqKJKkE1q1bx6BBg/jggw9CR2mq7cDRwLZ8XpzPSYC1NgO/bMLrY2Hjxo2cc8453iRIkjJg8+bNfOtb30rD8Ae4hTyHPzRtBQCiVYD1QMcmvk9ww4YN44knnqBNmzaho0iSimDXrl2cddZZPP98XivmcbOZ6Nh/3gWgKSsAtQFS8bzdZ599lgsuuMDLAyUphT755BMuueSStAx/gH+nCcMfmr4CANCB6AEEXQrwXsFdeOGFzJ49mxYtWoSOIkkqgKqqKsaNG8esWbNCRymUD4n2/nc05U3yvQqgrj1EKwkjCvBewb3xxhts2LCB8847j7Kypi6QSJJCqqqq4jvf+Q733Xdf6CiFdBPwTFPfpBArAABtgdVA9wK9X3CXXHIJ06dPp2XLlqGjSJLysHfvXi699FLmzp0bOkohvQ30AXY19Y0KtYv7MfC/CvResTBnzhwuuOACdu1q8t+xJKnE9uzZw6hRo9I2/CG6619BBlOhVgBq32sRMLCA7xncsGHDePDBB+ncuXPoKJKkRti8eTMXXHBBmk74q7UA+AZQU4g3K2QBABgAvEThVhZi4dhjj2XevHn06tUrdBRJ0gFUVlZyzjnn8MYbb4SOUmjVRDvYfyrUGxZ6UL8MzCjwewa3du1ahg4dyuLFi0NHkSQ14MUXX+TUU09N4/AH+D8UcPhDcfbUf0h0e8JUef/99zn99NOZOnVq6CiSpP3ceeednH766Wm5w9/+tgI/KvSbFqMAvEtUAlJn9+7dXH755UyYMMGTAyUpBvbs2cOVV17JFVdckeYbuf3fwHuFftNCnwNQqwx4FhhSpPcP7tRTT+W+++7zIUKSFMjatWsZO3YsS5YsCR2lmJ4FhlOgE//qKtbJetXA/wB2F+n9g1u8eDEnnHACd9xxR+gokpQ506ZN46STTkr78N8DfI8iDH8ozJ0AG7KJqGAML+I2gtq7dy+PPfYYq1ev5swzz/RBQpJUZJs3b2bixIn88z//M3v37g0dp9huAh4s1psX6xBArZZEZy32L/J2gjv88MO57bbbuOSSS0JHkaRUmjlzJtdffz3vv/9+6Cil8BrwN8AnxdpAsQsAwPFEJaB1CbYV3Pnnn8/tt99O9+6puSuyJAX1zjvv8P3vf5/HHnssdJRS2QV8HVhZzI0U8xBArY3AR8DZJdhWcKtXr+bXv/41e/fuZeDAgT5VUJLytHfvXqZMmcLFF1/M8uXLQ8cppeuAJ4q9kVKsANRu51HgWyXaXiwcddRR3HzzzVx22WU0a1aqv2pJSr5HH32U6667jsrKytBRSu0JollZlBP/6irlVDoMWAZ8uYTbjIWBAwdyww03cO6554aOIkmxtmDBAn70ox/x3HPPhY4Swkaic+ZKcpJDKe/Zv5Ho0sCit5q4efHFFznvvPMYNmxYVr+oJemAnn76aYYOHcrQoUOz+u9kNTCBEg1/KP1Dex4D/rnE24yN5557jmHDhjFgwACmTZvGvn37QkeSpGCqq6t59NFHGTx4MGeccQYLFiwIHSmknwJPlnKDIQ5MlwHzgLMCbDtWjjnmGK677jouu+wyOnXqFDqOJJXEli1buOeee7j11ltZv3596Dhx8BhwPtEqQMmEOjOtM7AE6Blo+7HSqlUrzjvvPCZPnsyZZ57pCYOSUunll1/mjjvuYMaMGXz88ceh48TFBqJL/jaVesMhJ81JwELA2+fVceyxxzJ69GhGjRpF//6pv3+SpJRbunQps2bNYvbs2axbty50nLjZCQwiOkG+5ELvao4D7olBjljq06cPI0eO5Oyzz2bQoEHeU0BS7O3bt49Fixbxu9/9jgceeIDVq1eHjhRXNcBYYFaoAHEYvDcCPwsdIu46derEiBEjGDFiBEOGDKGiosJDBZKCq66uZuXKlSxYsID58+czf/58tm3bFjpWEtwA/EvIAHGZIFOB74YOkSRdunRh8ODBDBw4kK997Wv079+f8vLy0LEkpVxlZSWvv/46y5Yt48UXX2TRokVs2bIldKykuRO4InSIuBSAQ4jufnRm6CBJ1rFjRyoqKujZsyc9evSgvLyc8vJyDjvsMLp27Uq3bt1o2bJl6JiSYmrPnj1s2rSJTZs28f777/PWW29RWVnJhg0bWLduHStXrmT79u2hYybdk8C3geDXgcelAAB0JDopsF/oIGnWvn172rdvT+vW0bOZOnXq5KEEKYNqamrYunUrALt372bHjh3s2LEjcKrUWwYMBWLRouL2L3934Dm8PFCSlC7rgG8AfwkdpFbcCgDA0UQl4Kuhg0iSVAB/Jhr+sXqyUalvBdwYbwN/C7wXOogkSU30AfBNYjb8IZ4FAGAN0V/Y5tBBJEnK01ai296vCh2kPnEtAACvA2djCZAkJc9motXsV0MHaUgczwHYXwXwe+AroYNIktQI7xPt+S8NHeRAklAAAHoTlYCjQgeRJOkAas9jezN0kINJSgGA6KqA+cCxoYNIklSPSmAEkIhnHMf5HID9vQWcDiwPnEOSpP0tA04jIcMfklUAAN4FBhPdNliSpDiYT3Sd/3+HDpKL5qED5GEv0eMTDwO+HjiLJCnbphI91ndn6CC5SmIBAKgGHie6xvKbJOtcBklS8tUQPcr+B0QzKXGSWgBqLQbWAucQPVFQkqRi2wlMAG4PHaQp0rLnfALwAD5ESJJUXGuBi4hO+ku0pJ0E2JClwEnAQ6GDSJJSax7wN6Rg+EPyDwHUtQeYDewCziA9qxuSpLBqgH8D/gfRjEmFtA7Jc4C7iK4UkCQpX+8BE4GnQgcptLQcAtjfPOB44NHQQSRJifUkcDIpHP6Q3gIA0TOYzweuJIHXZ0qSgtkNXA/8HQm7uU8u0noIYH/9gBlEVwtIktSQV4HxwMrQQYotTScBHsgHwJ1EKwFDgBZh40iSYmY38M9Ex/vfC5ylJLKyAlDXMcAdRFcKSJK0ALgCeCN0kFJK8zkADVlH9LjGicDmwFkkSeFsIzrWP4yMDX/IziGA+iwF7gG6Af3J5mqIJGVRNdGl4iOBPxBd5585Dr3IAOAWYGjoIJKkonoJuA54MXSQ0LJ4CKA+LxM9y/k8YEPYKJKkIvgz0aHfgTj8gWwfAqjPm8BvgO1EzxY4NGwcSVITfQD8hOjpfS8HzhIrHgJoWFvgauB/Ap0DZ5Ek5WYz8Euiw7vbAmeJJQvAwXUCfkB0pmj7wFkkSQe2nWjoO/gPwgLQeB2A7wL/ABwVOIsk6fPeA34N3ApsCZwlESwAuTsEuAD4J+CUwFkkKeuWAbcD04ju5qdGsgDkrxnwt0TnCZyDJ1RKUqnsI3rq6+2k9El9pWABKIwjiM4wnQz0DJxFktLqz0QPdvsV8FbgLIlnASisMqLbDF8OnAu0CRtHkhJvF/Aw8Fvgj0R38VMBWACKpw1RGbgEuAjvKSBJjbUH+D0wB3gQ2BE2TjpZAEqjI3A+URk4E1cGJGl/O4nuyz+HaI9/e9g46WcBKL3WwBCi1YERRM8hkKQsWg/M//TjCeCjsHGyxQIQXk/gLKIHEQ3BewxISq+3gQXA88CTQGXYONlmAYifo4iKwGDgNOB4onsPSFKS7AWWAwuBRUSD/89BE+lzLADx1wI4GuhHdLhgAFAB9MD/f5Li4b+BFcBKogfurPj0wxvzxJgDJLnaAuVERaBHnZ8fCRwGdAXaBcomKT0+AjYB7xPtwW8gWrqv/bGS6AQ+JYwFIN1aERWB2o/W/PWBRm2BlkRfA52CpJMU0laghuiSu9oBvv3TX2+q87EnSDpJkiRJkiQVwP8PaUUiwuEIcMkAAAAASUVORK5CYII=";
        closeImg.style.height = _t._p.aesthetics.closeBtn_height + "px";
        closeImg.style.width = _t._p.aesthetics.closeBtn_width + "px";

        if (_t._p.aesthetics.closeBtn_leftMargin) {
          closeImg.style.marginLeft =
            _t._p.aesthetics.closeBtn_leftMargin + "px";
        }
        if (_t._p.aesthetics.closeBtn_rightMargin) {
          closeImg.style.marginRight =
            _t._p.aesthetics.closeBtn_rightMargin + "px";
        }
        if (_t._p.aesthetics.closeBtn_topMargin) {
          closeImg.style.marginTop = _t._p.aesthetics.closeBtn_topMargin + "px";
        }
        if (_t._p.aesthetics.closeBtn_bottomMargin) {
          closeImg.style.marginBottom =
            _t._p.aesthetics.closeBtn_bottomMargin + "px";
        }

        closeButton.title = _t._p.aesthetics.closeBtn_Text;

        closeButton.appendChild(closeImg);

        var hasFloatingPlayerClosed = false;

        closeButton.addEventListener("click", function () {
          videoContainer.classList.add("fallBack");

          if (playerState === "inRead") {
            setTimeout(function () {
              tmsrv_player.dispose();
              if (
                _t._p.aesthetics.advertisingLabel &&
                _t._p.aesthetics.advertisingLabelText
              ) {
                document.getElementsByClassName(
                  "bsrv-advertise-label",
                )[0].style.display = "none";
              }
              videoContainer.classList.remove("fallBack");
              videoContainer.style.display = "none";
              const placeHolder = _t._u.D.getElementById("vidsrv_placeholder");
              placeHolder.classList.remove("placeHolder");
              placeHolder.style.display = "none";
            }, 500);

            return;
          }

          if (!hasFloatingPlayerClosed) {
            if (
              (floatingType === "ribbon" ||
                floatingType === "ribbonTransition") &&
              isContainerFloating
            ) {
              // if (forceFloatOnAd) {
              // }
              hasFloatingPlayerClosed = true;
              stopFloating();
              closeButton.style.display = "block";
              return;
            }

            // if (forceFloatOnAd) {
            // }

            hasFloatingPlayerClosed = true;

            myFloatingContainer.classList.remove("transition-float");
            myFloatingContainer.classList.remove("minimized-bx-float-player");

            if (_t._u && typeof _t._u.tevt === "function") {
              let json = {
                event: "floatClose",
                id: _t.adUnitID,
                pid: _t.pid,
                value: 1,
              };

              _t._u.tevt(json);
            } else {
            }
            if (isContainerFloating) {
              videoContainer.classList.remove("fallBack");
              myFloatingContainer.style.position = "relative";
              myFloatingContainer.style.bottom = "";
              myFloatingContainer.style.right = "";
              videoElmt.style.height = playerHeight + "px";
              videoElmt.style.width = playerWidth + "px";
              // closeButton.style.display = "none";
              floating = false;
              isContainerFloating = false;
            } else {
              setTimeout(function () {
                tmsrv_player.dispose();
                videoContainer.classList.remove("fallBack");
                videoContainer.style.display = "none";
                const placeHolder =
                  _t._u.D.getElementById("vidsrv_placeholder");
                placeHolder.classList.remove("placeHolder");
                placeHolder.style.display = "none";
              }, 500);
              Banner.style.display = "flex";
            }
          } else {
            if (
              _t._p.aesthetics.advertisingLabel &&
              _t._p.aesthetics.advertisingLabelText
            ) {
              document.getElementsByClassName(
                "bsrv-advertise-label",
              )[0].style.display = "none";
            }
            setTimeout(function () {
              tmsrv_player.dispose();
              videoContainer.classList.remove("fallBack");
              videoContainer.style.display = "none";
              const placeHolder = _t._u.D.getElementById("vidsrv_placeholder");
              placeHolder.classList.remove("placeHolder");
              placeHolder.style.display = "none";
            }, 500);
            myFloatingContainer.classList.remove("transition-float");
            myFloatingContainer.classList.remove("minimized-bx-float-player");
          }
        });

        if (_t._p.aesthetics.showPlaylist === true) {
          // if (width > 765) {
          tmsrv_player.playlistUi({
            vertical:
              _t._p.aesthetics.playlistPosition !== "bottom" &&
              playlistAdjust > 10
                ? true
                : false,
            horizontal:
              _t._p.aesthetics.playlistPosition === "bottom" ||
              playlistAdjust < 10
                ? true
                : false,
          });
          playlistUi.style.width = playerWidth + "px";
          if (
            _t._p.aesthetics.playlistPosition !== "bottom" &&
            playlistAdjust > 10
          ) {
            playlistUi.style.height = playerHeight + "px";
          }
          if (_t._p.aesthetics.previousNextButton) {
            const playlistContainer = document.querySelector(".vjs-playlist");
            const playlistItems =
              document.querySelectorAll(".vjs-playlist-item");
            const itemWidth =
              playlistItems[0].offsetWidth +
              parseInt(
                window.getComputedStyle(playlistItems[0]).marginRight,
                10,
              );

            let isDown = false;
            let startX;
            let scrollLeft;

            const scrollContainer = document.querySelector(".vjs-playlist");

            const startDragging = (x) => {
              isDown = true;
              startX = x - scrollContainer.offsetLeft;
              scrollLeft = scrollContainer.scrollLeft;
            };

            const stopDragging = () => {
              isDown = false;
            };

            const move = (x) => {
              if (!isDown) return;
              const walk = x - scrollContainer.offsetLeft - startX;
              scrollContainer.scrollLeft = scrollLeft - walk;
            };

            // Mouse events
            scrollContainer.addEventListener("mousedown", (e) => {
              startDragging(e.pageX);
            });
            scrollContainer.addEventListener("mouseup", stopDragging);
            scrollContainer.addEventListener("mouseleave", stopDragging);
            scrollContainer.addEventListener("mousemove", (e) => {
              if (!isDown) return;
              e.preventDefault();
              move(e.pageX);
            });

            // Touch events
            scrollContainer.addEventListener("touchstart", (e) => {
              startDragging(e.touches[0].pageX);
            });
            scrollContainer.addEventListener("touchend", stopDragging);
            scrollContainer.addEventListener("touchcancel", stopDragging);
            scrollContainer.addEventListener("touchmove", (e) => {
              if (!isDown) return;
              move(e.touches[0].pageX);
            });

            var prevPlayListParent = _t._u.D.createElement("span");
            prevPlayListParent.classList.add("vjs-icon-playList-prev-parent");
            var prevPlayListButton = _t._u.D.createElement("span");
            prevPlayListButton.classList.add("vjs-icon-playList-prev-item");
            prevPlayListButton.title = "Previous";
            prevPlayListButton.style.left = 0;
            prevPlayListButton.style.position = "absolute";
            // prevPlayListButton.style.bottom = "3.7pc";
            prevPlayListButton.style.bottom = "2.7pc";

            function previousPlayListButtonClickHandler() {
              scrollPlaylist(-itemWidth - 150);
            }
            prevPlayListButton.addEventListener(
              "click",
              previousPlayListButtonClickHandler,
            );
            prevPlayListButton.addEventListener(
              "touchstart",
              previousPlayListButtonClickHandler,
            );

            var nextPlayListParent = _t._u.D.createElement("span");
            nextPlayListParent.classList.add("vjs-icon-playList-next-parent");
            var nextPlayListButton = _t._u.D.createElement("span");
            nextPlayListButton.classList.add("vjs-icon-playList-next-item");
            nextPlayListButton.title = "Next";
            nextPlayListButton.style.position = "absolute";
            // nextPlayListButton.style.bottom = "3.7pc";
            nextPlayListButton.style.bottom = "2.7pc";
            nextPlayListButton.style.right = "0";

            function nextPlayListButtonClickHandler() {
              scrollPlaylist(itemWidth + 150);
            }

            function scrollPlaylist(amount) {
              playlistContainer.scrollBy({
                left: amount,
                behavior: "smooth",
              });
            }
            nextPlayListButton.addEventListener(
              "click",
              nextPlayListButtonClickHandler,
            );
            nextPlayListButton.addEventListener(
              "touchstart",
              nextPlayListButtonClickHandler,
            );

            prevPlayListParent.appendChild(prevPlayListButton);
            nextPlayListParent.appendChild(nextPlayListButton);
            playlistUi.appendChild(prevPlayListParent);
            playlistUi.appendChild(nextPlayListParent);
          }
          const playlistItemScroll = document.querySelector(`.vjs-selected`);
          playlistItemScroll.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          // }
        }

        if (focTagState) {
          const focTag = isMobile
            ? _t._p.config.mobileAdConfig.focTag
            : _t._p.config.focTag;

          const focSize = isMobile
            ? _t._p.config.mobileAdConfig.focSize
            : _t._p.config.focSize;

          let focAdded = false;

          // const [focWidth, focHeight] = focSize == undefined || '' ? "0x0"  :focSize.split('x');

          const [focWidth, focHeight] =
            typeof focSize === "string" && focSize.includes("x")
              ? focSize.split("x")
              : ["0", "0"];

          function addFocToPlayer() {
            const containerWidth = document.getElementById(
              "vidsrv_content_video",
            ).offsetWidth;
            var parentdivElement = document.createElement("div");
            parentdivElement.id = "parent-div";
            parentdivElement.style.display = "flex";
            parentdivElement.style.justifyContent = "center";
            parentdivElement.style.position = "relative";
            var divElement = document.createElement("div");
            divElement.id = "gpt-passback-dsk";
            // divElement.classList.add("banner-ad");
            // divElement.style.width = focWidth + "px";
            // divElement.style.height = focHeight + "px";
            divElement.style.width = "0" + "px";
            divElement.style.height = "0" + "px";
            divElement.style.display = "flex";
            divElement.style.justifyContent = "center";
            divElement.style.position = "relative";
            divElement.style.transformOrigin = "center";
            divElement.style.marginTop =
              containerWidth >= 640
                ? "-0.2pc"
                : containerWidth <= 400 && isMobile
                  ? "-0.7pc"
                  : "-0.7pc";
            divElement.style.transform =
              containerWidth >= 640
                ? "scale(0.879)"
                : containerWidth === 400
                  ? "scale(0.55)"
                  : containerWidth < 400 && isMobile
                    ? "scale(0.885)"
                    : "scale(0.885)";
            divElement.style.zIndex = "999999";
            parentdivElement.appendChild(divElement);
            placeHolder.appendChild(parentdivElement);

            // 3) Call your iframe helper:
            const adIframe = _t._u.createIframe(
              divElement, // parent element
              _t._u.D, // doc
              focWidth, // width
              focHeight, // height
              focTag, // URI-encoded HTML
            );
          }

          function scaleAd() {
            const container = document.getElementById("vidsrv_content_video");
            const ad = document.getElementById("gpt-passback-dsk");

            const containerWidth = container.offsetWidth;
            if (containerWidth >= 640) {
              ad.style.transform = "scale(0.879)";
            } else if (containerWidth === 400) {
              ad.style.transform = "scale(0.55)";
              ad.style.marginTop = "-1pc";
            } else if (containerWidth === 320) {
              ad.style.transform = "scale(0.885)";
              ad.style.height = "50px";
            } else {
              ad.style.transform = "scale(0.885)";
              ad.style.height = "50px";
            }
          }

          // addFocToPlayer();
          if (!isHybrid) {
            addFocToPlayer();
          }

          function clearFOC() {
            const interactiveSlider =
              document.getElementById("interactive_sldr");
            const interactiveControls = document.getElementById(
              "interactive_controls",
            );

            const interstitialMain = document.getElementById("tmsrv_main_blur");
            interstitialMain && interstitialMain.remove();

            interactiveSlider && interactiveSlider.remove();
            interactiveControls && interactiveControls.remove();
            isSliderOn = false;
            // this.sldr_mod.closeUnitForRef();
          }

          function renderFOC() {
            clearFOC(); // avoid duplicate DOM
            isSliderOn = true;
            addFocToPlayer();
            focAdded = true;

            // Observe the entire document for added nodes
            const observer = new MutationObserver((mutations, obs) => {
              const closeBtn = document.getElementById("tmsrv_CloseBtn");

              if (closeBtn) {
                closeBtn.addEventListener(
                  "click",
                  () => {
                    // clearFOC();
                  },
                  { once: true }, // ensure only one listener ever runs
                );

                obs.disconnect(); // stop observing once done
              }
            });

            // Start observing DOM changes
            observer.observe(document.body, {
              childList: true,
              subtree: true,
            });
          }

          window.addEventListener("resize", scaleAd);
          window.addEventListener("load", scaleAd);
        }

        if (playerState === "floating") {
          var myFloatingContainer = document.getElementById("vidsrv_wrapper");
          var videoElmt = document.getElementById("vidsrv_content_video");
          var placeHldr = document.getElementById("vidsrv_placeholder");
          var advertiserLabelFloat = document.getElementById(
            "bsrv_advertisement_label",
          );
          const rectOrg = videoElmt.getBoundingClientRect();
          let floatingReady = false;

          // unlock floating after first layout settles
          setTimeout(
            () => {
              floatingReady = true;
            },
            isHybrid ? 3000 : 100,
          );

          var triggerOffset = floatOnView / 100;
          triggerOffset = 0.7; // as before
          var isContainerFloating = false;
          isAdPlaying = false;
          var Banner = document.getElementById("gpt-passback-dsk");

          let originalPosition = 0;
          let isOriginalPositionSet = false;

          let floatStartedAtY = 0;

          const maxVideoHeightPx = _t._p.aesthetics.mobileSettings.ribbonHeight;
          const maxVideoWidthPx = 256; //or 320 we can give but small devices have issue

          function resizeRibbonVideo() {
            const ribbon = document.querySelector(".ribbon-floating");
            if (!ribbon) return;
            const video =
              ribbon.querySelector("#vidsrv_content_video") ||
              ribbon.querySelector("video");
            if (!video) return;

            const h = Math.min(ribbon.offsetHeight, maxVideoHeightPx);
            const idealW = Math.round((h * 16) / 9);
            const w = Math.min(idealW, maxVideoWidthPx, window.innerWidth);

            video.style.width = `${w}px`;
            video.style.height = `${h}px`;
          }

          new MutationObserver(resizeRibbonVideo).observe(myFloatingContainer, {
            attributes: true,
            attributeFilter: ["class"],
          });
          window.addEventListener("resize", resizeRibbonVideo);

          let lastTop = videoElmt.getBoundingClientRect().top + window.scrollY;
          let unchangedCount = 0;
          const maxUnchangedCount = 5;

          const recalibrationInterval = setInterval(() => {
            const currentTop =
              videoElmt.getBoundingClientRect().top + window.scrollY;

            if (Math.abs(currentTop - lastTop) < 10) {
              unchangedCount++;
            } else {
              unchangedCount = 0;
            }

            if (
              !isContainerFloating &&
              Math.abs(currentTop - originalPosition) > 100
            ) {
              originalPosition = currentTop;
            }

            lastTop = currentTop;

            if (unchangedCount >= maxUnchangedCount) {
              clearInterval(recalibrationInterval);
            }
          }, 3e3);

          function startFloating() {
            // Show/hide advertiser label if needed
            if (!isSliderOn) {
              videoContainer.style.display = "block";
            }
            if (!isAdPlaying && !isSliderOn) {
              if (focTagState && isHybrid) {
                renderFOC();
                videoContainer.style.display = "none";
              }
            }

            floatStartedAtY = window.scrollY;

            if (advertisingLabel && advertisingLabelText) {
              if (floatAdvertiserLabel) {
                advertiserLabelFloat.style.display = "block";
              } else {
                advertiserLabelFloat.style.display = "none";
              }
            }

            videoContainer.classList.remove("SocialBackdropEnabled");
            overlayContainer.style.filter = "none";
            overlayContainer.style.pointerEvents = "all";
            imageOverlay.style.filter = "none";
            imageOverlay.style.pointerEvents = "all";
            shareOptionsContainer.style.display = "none";
            commentsContainer.style.display = "none";
            if (floatingOnlyOnAd) {
              playerMode = isAdPlaying && CheckPlayerMode();
            }
            if (!playerMode && floatingOnlyOnAd) {
              return;
            }

            // Common: make container fixed, hide GPT banner, etc.
            myFloatingContainer.style.position = "fixed";
            if (floatingCloseButton) {
              closeButton.style.display = "block";
            }
            if (Banner !== null) {
              Banner.style.display = "none";
            }
            unmuteButton.style.display = "none";
            wrapper.style.minHeight = "0px";

            /* ── RIBBON MODE ── */
            if (
              floatingType === "ribbon" ||
              floatingType === "ribbonTransition"
            ) {
              myFloatingContainer.classList.add("ribbon-floating");
              myFloatingContainer.classList.remove("small");

              myFloatingContainer.style.setProperty(
                "margin-top",
                `${floatingMarginTop}px`,
                "important",
              );

              // (video is already 100%×100% via CSS)
              /* ── NORMAL MODE ── */
            } else {
              myFloatingContainer.classList.remove("ribbon-floating", "small");

              if (floatingPlacement === "bottom-left") {
                myFloatingContainer.style.top = "";
                myFloatingContainer.style.right = "";
                myFloatingContainer.style.bottom = "0px";
                myFloatingContainer.style.left = "0px";
              } else if (floatingPlacement === "bottom-right") {
                myFloatingContainer.style.top = "";
                myFloatingContainer.style.left = "";
                myFloatingContainer.style.bottom = "0px";
                myFloatingContainer.style.right = "0px";
              } else if (floatingPlacement === "top-right") {
                myFloatingContainer.style.bottom = "";
                myFloatingContainer.style.left = "";
                myFloatingContainer.style.top = "0px";
                myFloatingContainer.style.right = "0px";
              } else if (floatingPlacement === "top-left") {
                myFloatingContainer.style.bottom = "";
                myFloatingContainer.style.right = "";
                myFloatingContainer.style.top = "0px";
                myFloatingContainer.style.left = "0px";
              }

              myFloatingContainer.style.marginLeft = floatingMarginLeft + "px";
              myFloatingContainer.style.marginRight =
                floatingMarginRight + "px";
              myFloatingContainer.style.marginBottom =
                floatingMarginBottom + "px";
              myFloatingContainer.style.marginTop = floatingMarginTop + "px";

              if (floatingSize === "vhandvw") {
                videoElmt.style.height =
                  playerHeight / (100 / floatingSizeVH) + "px";
                videoElmt.style.width =
                  playerWidth / (100 / floatingSizeVW) + "px";
              } else {
                videoElmt.style.height = floatingSizeHeight + "px";
                videoElmt.style.width = floatingSizeWidth + "px";
              }

              if (parseInt(videoElmt.style.width) < 300) {
                myFloatingContainer.classList.add("minimized-bx-float-player");
              }
            }

            myFloatingContainer.classList.add("transition-float");
            myFloatingContainer.classList.remove("transition-normal");

            myFloatingContainer.style.setProperty(
              "z-index",
              floatingZindex,
              "important",
            );

            isContainerFloating = true;
            floating = true;
            resizeRibbonVideo();
          }

          function stopFloating() {
            videoContainer.style.display = "block";
            if (focTagState && isHybrid) {
              if (isSliderOn) {
                clearFOC();
              }
            }

            if (advertisingLabel && advertisingLabelText) {
              if (mainAdvertisingLabel) {
                advertiserLabelFloat.style.display = "block";
              } else {
                advertiserLabelFloat.style.display = "none";
              }
            }

            myFloatingContainer.classList.add("transition-normal");
            myFloatingContainer.classList.remove("transition-float");
            myFloatingContainer.classList.remove("minimized-bx-float-player");

            /* ── RIBBON MODE RESET ── */
            if (
              floatingType === "ribbon" ||
              floatingType === "ribbonTransition"
            ) {
              myFloatingContainer.classList.remove("ribbon-floating", "small");

              myFloatingContainer.style.position = "relative";
              myFloatingContainer.style.top = "";
              myFloatingContainer.style.left = "";
              myFloatingContainer.style.right = "";
              myFloatingContainer.style.width = "";
              myFloatingContainer.style.height = "";
              myFloatingContainer.style.margin = "";

              videoElmt.style.width = playerWidth + "px";
              videoElmt.style.height = playerHeight + "px";

              if (floatingCloseButton) {
                closeButton.style.display = "none";
              }

              myFloatingContainer.style.setProperty("z-index", 0, "important");
              if (Banner !== null) {
                Banner.style.display = "flex";
              }

              // ── **NEW**: reset the floating flags here too:
              isContainerFloating = false;
              floating = false;

              /* ── NORMAL MODE RESET ── */
            } else {
              myFloatingContainer.style.position = "relative";
              myFloatingContainer.style.bottom = "";
              myFloatingContainer.style.right = "";

              if (!unmutedFlag) {
                unmuteButton.style.display = "flex";
                unmuteButton.style.alignItems = "center";
                unmuteButton.innerHTML =
                  "Click To Unmute " +
                  '<img style="width:13px; height:13px; background-color:white; border-radius:50%;" ' +
                  'src="' +
                  muteIcon +
                  '" alt="mute" />';
              }

              wrapper.style.minHeight = playerHeight + "px";

              myFloatingContainer.style.marginLeft =
                _t._p.aesthetics.marginLeft + "px";
              myFloatingContainer.style.marginRight =
                _t._p.aesthetics.marginRight + "px";
              myFloatingContainer.style.marginBottom =
                _t._p.aesthetics.marginBottom + "px";
              myFloatingContainer.style.marginTop =
                _t._p.aesthetics.marginTop + "px";

              videoElmt.style.height = playerHeight + "px";
              videoElmt.style.width = playerWidth + "px";

              if (floatingCloseButton) {
                closeButton.style.display = "none";
              }

              myFloatingContainer.style.setProperty("z-index", 0, "important");
              isContainerFloating = false;
              floating = false;

              if (_t._p.aesthetics.closeBtn) {
                closeButton.style.display = "none";
              }
              if (Banner !== null) {
                Banner.style.display = "flex";
              }
            }
            floatStartedAtY = 0;
          }

          const isUserConsentGiven = userSession != null;

          if (!floatOnViewPlayer) {
            originalPosition = rectOrg.top + window.scrollY;
            isOriginalPositionSet = true;
          }

          const observerOptions = {
            _r: null,
            rootMargin: "0px",
            threshold: 0.5,
          };
          const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting && !isOriginalPositionSet) {
                originalPosition =
                  entry.target.getBoundingClientRect().top + window.scrollY;
                isOriginalPositionSet = true;
                observer.disconnect();
              }
            });
          }, observerOptions);
          observer.observe(videoElmt);

          function handleFloatingBehavior() {
            if (!floatingReady) {
              return;
            }

            if (!isOriginalPositionSet && floatOnViewPlayer) {
              return;
            }

            const popupValidation =
              _t._p.aesthetics.user_consent && isUserConsentGiven
                ? isPopup
                : false;
            if (
              hasFloatingPlayerClosed ||
              !playerCameToView ||
              popupValidation
            ) {
              return;
            }

            const rect = videoElmt.getBoundingClientRect();
            const viewportHeight = window.innerHeight;

            const triggerPosition =
              originalPosition + triggerOffset * rect.height;
            const upperTriggerPosition =
              originalPosition - triggerOffset * rect.height;

            const adjustedUpperTrigger = isMobile
              ? viewportHeight * 0.7
              : viewportHeight * 0.5;

            if (floatOnlyBottom) {
              if (window.scrollY > triggerPosition && !isContainerFloating) {
                startFloating();
              } else if (
                window.scrollY <= triggerPosition &&
                isContainerFloating
              ) {
                stopFloating();
              }
            } else {
              if (
                window.scrollY > triggerPosition ||
                window.scrollY < upperTriggerPosition - adjustedUpperTrigger
              ) {
                if (!isContainerFloating) {
                  startFloating();
                }
              } else if (
                window.scrollY <= triggerPosition &&
                window.scrollY >= upperTriggerPosition - adjustedUpperTrigger &&
                isContainerFloating
              ) {
                stopFloating();
              }
            }
          }

          function handleResizeAndScroll() {
            handleFloatingBehavior();

            if (isContainerFloating && floatingType === "ribbonTransition") {
              // const scrolledSinceFloat = window.scrollY - floatStartedAtY;
              const scrolledSinceFloat = Math.max(
                0,
                window.scrollY - floatStartedAtY,
              );

              if (
                scrolledSinceFloat >
                window.innerHeight *
                  _t._p.aesthetics.mobileSettings.ribbonTransitionOnScroll
              ) {
                if (!myFloatingContainer.classList.contains("small")) {
                  myFloatingContainer.classList.add("small");
                  myFloatingContainer.style.height =
                    _t._p.aesthetics.mobileSettings.ribbonTransitionHeight +
                    "px";
                }
              } else {
                if (myFloatingContainer.classList.contains("small")) {
                  myFloatingContainer.classList.remove("small");
                  myFloatingContainer.style.height =
                    _t._p.aesthetics.mobileSettings.ribbonHeight + "px";
                }
              }
              resizeRibbonVideo();
            }

            if (
              _t._p.aesthetics.showPlaylist &&
              _t._p.aesthetics.playlistPosition === "outer-right"
            ) {
              let placeHolderWidths =
                document.getElementById("vidsrv_placeholder").offsetWidth;
              let playlistAdjusts = placeHolderWidths - (playerWidth + 130);
              let playlistAngleID = document.getElementById("bsrv-playlist");

              if (playlistAdjusts < 10) {
                skipContentButton.style.bottom = "95px";
                stayContentButton.style.bottom = "55px";
                newDiv.classList.add("btm_plst_yes");
                playlistUi.style.height = "unset";
                playlistAngleID &&
                  playlistAngleID.classList.remove("vjs-playlist-vertical");
                playlistAngleID &&
                  playlistAngleID.classList.add("vjs-playlist-horizontal");
                tmsrv_player.playlistUi({
                  vertical: false,
                  horizontal: true,
                });
                videoContainer.appendChild(playlistUi);
              } else {
                skipContentButton.style.bottom = "95px";
                stayContentButton.style.bottom = "55px";
                playlistUi.style.height = playerHeight + "px";
                newDiv.classList.remove("btm_plst_yes");
                playlistAngleID &&
                  playlistAngleID.classList.remove("vjs-playlist-horizontal");
                playlistAngleID &&
                  playlistAngleID.classList.add("vjs-playlist-vertical");
                tmsrv_player.playlistUi({
                  vertical: true,
                  horizontal: false,
                });
                wrapper.appendChild(playlistUi);
              }
            }
          }

          window.addEventListener("resize", handleResizeAndScroll);
          window.addEventListener("scroll", handleResizeAndScroll);

          handleFloatingBehavior();
        } else if (playerState === "inRead") {
          function handlePlayerVisibility(entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                if (pauseOnUnseen && !isAdPlaying) {
                  // tmsrv_player.play();
                  tmsrv_player
                    .play()
                    .then(() => {
                      playerLogs && log("Initial play succeeded...");
                    })
                    .catch((error) => {
                      if (error.name === "AbortError") {
                        console.warn(
                          "Play request was aborted — safe to ignore.",
                        );
                        return;
                      }
                      playerLogs &&
                        console.error("Video playback failed:", error);

                      // Only retry muted autoplay if player is paused
                      if (tmsrv_player.paused()) {
                        // Delay mute to avoid interfering with playback
                        setTimeout(() => {
                          tmsrv_player.muted(true);

                          tmsrv_player
                            .play()
                            .then(() => {
                              playerLogs &&
                                log("Muted autoplay succeeded after error.");
                            })
                            .catch((err) => {
                              playerLogs &&
                                console.error("Muted retry also failed:", err);
                            });
                        }, 50); // slight delay helps in some browsers
                      }
                    });
                }
              } else {
                if (pauseOnUnseen && !isAdPlaying) {
                  tmsrv_player.pause();
                }
              }
            });
          }

          var playerObserverOptions = {
            _r: null,
            rootMargin: "0px",
            threshold: 0.1,
          };
          var myFloatingContainerRef =
            document.getElementById("vidsrv_wrapper");

          var playerObserver = new IntersectionObserver(
            handlePlayerVisibility,
            playerObserverOptions,
          );
          playerObserver.observe(myFloatingContainerRef);
          function handleResizePlaylist() {
            if (
              _t._p.aesthetics.showPlaylist &&
              _t._p.aesthetics.playlistPosition === "outer-right"
            ) {
              let placeHolderWidths =
                document.getElementById("vidsrv_placeholder").offsetWidth;
              let playlistAdjusts = placeHolderWidths - (playerWidth + 130);
              let playlistAngleID = document.getElementById("bsrv-playlist");

              if (playlistAdjusts < 10) {
                skipContentButton.style.bottom = "95px";
                stayContentButton.style.bottom = "55px";
                newDiv.classList.add("btm_plst_yes");
                playlistUi.style.height = "unset";
                playlistAngleID.classList.remove("vjs-playlist-vertical");
                playlistAngleID.classList.add("vjs-playlist-horizontal");
                tmsrv_player.playlistUi({
                  vertical: false,
                  horizontal: true,
                });
                videoContainer.appendChild(playlistUi);
              } else {
                skipContentButton.style.bottom = "95px";
                stayContentButton.style.bottom = "55px";
                playlistUi.style.height = playerHeight + "px";
                newDiv.classList.remove("btm_plst_yes");
                playlistAngleID.classList.remove("vjs-playlist-horizontal");
                playlistAngleID.classList.add("vjs-playlist-vertical");
                tmsrv_player.playlistUi({
                  vertical: true,
                  horizontal: false,
                });
                wrapper.appendChild(playlistUi);
              }
            }
          }

          window.addEventListener("resize", handleResizePlaylist);
        }

        tmsrv_player.on("ads-ad-started", () => {
          if (
            playerState === "floating" &&
            (floatingOnlyOnAd || forceFloatOnAd) &&
            !isContainerFloating
          ) {
            if (forceFloatOnAd) {
              hasFloatingPlayerClosed = false;
            }
            handleFloatingBehavior();
          }
          if (focTagState && isHybrid) {
            clearFOC();
            if (!isContainerFloating) {
              videoContainer.style.display = "block";
            }
          }
        });

        videoContainer.appendChild(imageOverlay);
        if (closeBtn) {
          videoContainer.appendChild(closeButton);
        }

        let videoContainerInner = document.getElementById(
          "vidsrv_content_video",
        );
        videoContainerInner.appendChild(skipContentButton);
        videoContainerInner.appendChild(stayContentButton);

        videoContainer.appendChild(autoSkipContentButton);
        videoContainer.appendChild(unmuteButton);
        videoContainer.appendChild(shareOptionsContainer);
        videoContainer.appendChild(commentsContainer);

        // videoContainer.appendChild(contentTitle);
        videoContainer.appendChild(overlayContainer);

        if (!_t._p.aesthetics.logo) {
          imageOverlay.style.display = "none";
        }

        if (!_t._p.aesthetics.closeBtn) {
          closeButton.style.display = "none";
        }

        if (userSession) {
          isUserWantSound = Boolean(userSession === "Yes");
        }

        function showPopup() {
          isPopup = true;

          const popup = document.createElement("div");
          popup.id = "popup";
          popup.className = "bsrv-popup-overlay";

          const popupContent = document.createElement("div");
          popupContent.className = "bsrv-popup-content";
          popupContent.style.borderRadius =
            _t._p.aesthetics.user_consent_close_position == "top-left"
              ? "0px 5px 5px 5px"
              : _t._p.aesthetics.user_consent_close_position == "top-right"
                ? "5px 0px 5px 5px"
                : "5px";

          const closeImageContent = document.createElement("div");
          closeImageContent.className = "clsImg-content";
          closeImageContent.style.right =
            _t._p.aesthetics.user_consent_close_position == "top-left" ||
            _t._p.aesthetics.user_consent_close_position == "inner-left"
              ? "unset"
              : 0;
          closeImageContent.style.margin =
            _t._p.aesthetics.user_consent_close_position == "top-left" ||
            _t._p.aesthetics.user_consent_close_position == "top-right"
              ? "-1.8pc 0"
              : 0;

          const clseButton = document.createElement("img");
          clseButton.id = "clseButton";
          clseButton.src =
            "data:image/png;base64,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";
          clseButton.className = "bsrv-close-image";
          clseButton.alt = "bsrv-close-image";

          const counterClose = document.createElement("h6");
          counterClose.textContent = 6;
          counterClose.style.textAlign = "center";
          counterClose.style.lineHeight = 2;

          const playImage = document.createElement("img");
          playImage.className = "play-image";
          playImage.src =
            "data:image/png;base64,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";
          playImage.alt = "play-image";

          const textCenter = document.createElement("div");
          textCenter.style.textAlign = "center";
          textCenter.style.padding = "20px";

          const heading5 = document.createElement("h5");
          heading5.textContent = _t._p.aesthetics.user_consent_title;

          const heading4 = document.createElement("h4");
          heading4.textContent = _t._p.aesthetics.user_heading_text;

          const yesButton = document.createElement("button");
          yesButton.id = "yesButton";
          yesButton.className = "yes-button";
          yesButton.style.backgroundColor =
            _t._p.aesthetics.user_consent_button_color || "#cfff04";
          yesButton.textContent = _t._p.aesthetics.user_consent_button_text;

          const noButton = document.createElement("a");
          noButton.id = "noButton";
          noButton.className = "link";
          noButton.style.textDecoration = "underline";
          noButton.textContent = _t._p.aesthetics.user_consent_cancel_text;

          textCenter.appendChild(playImage);
          textCenter.appendChild(heading5);
          textCenter.appendChild(heading4);
          textCenter.appendChild(yesButton);
          textCenter.appendChild(document.createElement("br"));
          textCenter.appendChild(noButton);
          closeImageContent.appendChild(counterClose);
          closeImageContent.appendChild(clseButton);

          popupContent.appendChild(closeImageContent);
          popupContent.appendChild(textCenter);

          popup.appendChild(popupContent);

          _t._u.D.body.appendChild(popup);

          const popupEle = document.getElementById("popup");

          setTimeout(() => {
            popupEle.style.visibility = "visible";
          }, 1e3);

          var counter = _t._p.aesthetics.user_consent_close_button_timer;
          var timer = setInterval(function () {
            counterClose.textContent = --counter;
          }, 1e3);

          setTimeout(function () {
            clearInterval(timer);
            clseButton.style.display = "block";
            counterClose.style.display = "none";
          }, counter * 1e3);

          yesButton.addEventListener("click", (event) => {
            event.stopPropagation();
            handleUserConsent("Yes");

            if (_t._u && typeof _t._u.tevt === "function") {
              let json = {
                event: "consentInteraction",
                id: _t.adUnitID,
                pid: _t.pid,
                value: "SoundON",
              };

              _t._u.tevt(json);
            } else {
            }
          });

          noButton.addEventListener("click", (event) => {
            event.stopPropagation();
            handleUserConsent("No");

            if (_t._u && typeof _t._u.tevt === "function") {
              let json = {
                event: "consentInteraction",
                id: _t.adUnitID,
                pid: _t.pid,
                value: "SoundOff",
              };

              _t._u.tevt(json);
            } else {
            }
          });

          clseButton.addEventListener("click", (event) => {
            event.stopPropagation();
            handleUserConsent("x");

            if (_t._u && typeof _t._u.tevt === "function") {
              let json = {
                event: "consentInteraction",
                id: _t.adUnitID,
                pid: _t.pid,
                value: "X",
              };

              _t._u.tevt(json);
            } else {
            }
          });

          if (_t._u && typeof _t._u.tevt === "function") {
            let json = {
              event: "userConsent",
              id: _t.adUnitID,
              pid: _t.pid,
              value: 1,
            };

            _t._u.tevt(json);
          } else {
          }
        }

        function handleUserConsent(consentValue) {
          isUserWantSound = consentValue === "Yes";
          isPopup = false;

          isUserConsentClicked = true;

          if (!isUserWantSound && clickToPlay) {
            isUserConsentClicked = false;
          }

          const sessionType = userConsentFreqType;

          if (sessionType === "tab") {
            sessionStorage.setItem("bx_user_consent", consentValue);
          } else if (sessionType === "browser") {
            sessionStorage.setItem("bx_user_consent", consentValue);
            manageBrowserSession(consentValue);
          } else if (sessionType === "lifetime") {
            localStorage.setItem("bx_user_consent", consentValue);
          }

          if (consentValue === "Yes") {
            changeVolumeState(false, "player");
            if (clickToPlay) {
              startPlayer(true);
            }
            isUserInteractedwithPageOrNot = true;
          } else {
            changeVolumeState(true, "player");
            if (clickToPlayRequestAd) {
              startPlayer(false);
            }
          }

          document.body.removeChild(document.getElementById("popup"));
        }

        function manageBrowserSession(consentValue) {
          const currentTime = new Date().getTime();
          let intervalTime;
          let expirationTime;

          const frequency = parseInt(userConsentBrowserSessionFreq);
          const sessionType = userConsentBrowserSessionType;

          if (sessionType.includes("h")) {
            const hours = 1;
            const intervalInMinutes = (hours * 60) / frequency;
            intervalTime = intervalInMinutes * 60 * 1e3;
            expirationTime = currentTime + intervalTime;
          } else if (sessionType.includes("m")) {
            const minutes = 1;
            const intervalInMinutes = minutes / frequency;
            intervalTime = intervalInMinutes * 60 * 1e3;
            expirationTime = currentTime + intervalTime;
          } else if (sessionType.includes("d")) {
            const days = 1;
            const intervalInHours = (days * 24) / frequency;
            intervalTime = intervalInHours * 60 * 60 * 1e3;
            expirationTime = currentTime + intervalTime;
          }

          sessionStorage.setItem("bx_user_consent_expiry", expirationTime);

          const storedExpiryTime = sessionStorage.getItem(
            "bx_user_consent_expiry",
          );
          if (currentTime > storedExpiryTime) {
            sessionStorage.removeItem("bx_user_consent");
            sessionStorage.removeItem("bx_user_consent_expiry");
            setTimeout(
              () => {
                showPopup();
              },
              clickToPlayRequestAd ? 10000 : 50,
            );
          }
        }

        function playVideo(entry, observer) {
          if (
            entry.isIntersecting &&
            entry.intersectionRatio >= thresholdPercentage
          ) {
            playerCameToView = true;

            if (!clickToPlay) {
              startPlayer(false);
            }

            if (_t._u && typeof _t._u.tevt === "function") {
              var json = {
                event: "pView",
                id: _t.adUnitID,
                pid: _t.pid,
                value: true,
              };
              _t._u.tevt(json);
            }

            observer.unobserve(vidsrv_content_video);
          }
        }

        const thresholdPercentage = parseInt(startOnView) / 100;

        if (autoPlay || floatOnViewPlayer || playOnView || clickToPlay) {
          const options = {
            _r: null,
            rootMargin: "0px",
            threshold: thresholdPercentage,
          };
          const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
              playVideo(entry, observer);
            });
          }, options);
          observer.observe(vidsrv_content_video);
        }

        function showConsent(entry, observer) {
          if (
            entry.isIntersecting &&
            entry.intersectionRatio >= thresholdPercentagePopup
          ) {
            // playerCameToView = true;

            const sessionType = userConsentFreqType;

            if (sessionType === "tab") {
              userSession = sessionStorage.getItem("bx_user_consent");
            } else if (sessionType === "browser") {
              const expiryTime = sessionStorage.getItem(
                "bx_user_consent_expiry",
              );
              if (new Date().getTime() < expiryTime) {
                userSession = sessionStorage.getItem("bx_user_consent");
              } else {
                sessionStorage.removeItem("bx_user_consent");
                sessionStorage.removeItem("bx_user_consent_expiry");
                userSession = null;
              }
            } else if (sessionType === "lifetime") {
              userSession = localStorage.getItem("bx_user_consent");
            }

            if (userSession === null && userConsent) {
              // showPopup();
              setTimeout(
                () => {
                  showPopup();
                },
                clickToPlayRequestAd ? 10000 : 50,
              );
            }

            observer.unobserve(vidsrv_content_video);
          }
        }

        const thresholdPercentagePopup = parseInt(userConsentViewOn) / 100;
        if (userConsent) {
          const options = {
            _r: null,
            rootMargin: "0px",
            threshold: thresholdPercentagePopup,
          };
          const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
              showConsent(entry, observer);
            });
          }, options);
          observer.observe(vidsrv_content_video);
        }

        function sendRequests(entry, observer) {
          if (
            (entry.isIntersecting &&
              entry.intersectionRatio >= reqAdsPercentage) ||
            reqAdsPercentage === 0
          ) {
            playerCameToView = true;
            const checkInterval = setInterval(() => {
              if (isPlayerReady) {
                if (
                  isPrerollEn || // always allow if preroll is active
                  (tmsrv_player.paused() && continueReqOnPause) ||
                  !tmsrv_player.paused() //paused
                ) {
                  if (
                    (isDesktopAdEnalbed && !isMobile) ||
                    (isMobileAdSettings && isMobile) ||
                    (isDesktopAdEnalbed && isMobileAdSettings)
                  ) {
                    requestAds(!tmsrv_player.muted());
                    observer.unobserve(vidsrv_content_video);
                    clearInterval(checkInterval);
                  }
                } else {
                }
              } else {
              }
            }, 500);
          }
        }

        const reqAdsPercentage = parseInt(reqAdsOnView) / 100;

        isUserConsentClicked = userSession !== null;
        if (!clickToPlayRequestAd || autoPlay || playOnView) {
          const options = {
            _r: null,
            rootMargin: "0px",
            threshold: reqAdsPercentage,
          };
          const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
              sendRequests(entry, observer);
            });
          }, options);
          observer.observe(vidsrv_content_video);
        }

        const clickToPlayRequestView = !isNaN(
          parseInt(clickToPlayRequestAdViewport),
        )
          ? parseInt(clickToPlayRequestAdViewport) / 100
          : 0.5;

        function sendRequestsClickToPlay(entry, observer) {
          if (
            entry.isIntersecting &&
            entry.intersectionRatio >= clickToPlayRequestView
          ) {
            playerCameToView = true;
            const checkInterval = setInterval(() => {
              if (isPlayerReady && !isAdPlaying) {
                tmsrv_player.play();
                requestAds(!tmsrv_player.muted());
                observer.unobserve(vidsrv_content_video);
                clearInterval(checkInterval);
              } else {
              }
              if (_t._u && typeof _t._u.tevt === "function") {
                let json = {
                  event: "autoPlayCon",
                  id: _t.adUnitID,
                  pid: _t.pid,
                  value: 1,
                };

                _t._u.tevt(json);
              } else {
              }
            }, 1e3);
          }
        }

        if (true) {
          if (clickToPlayRequestAd) {
            const options = {
              _r: null,
              rootMargin: "0px",
              threshold: clickToPlayRequestView,
            };
            const observer = new IntersectionObserver((entries, observer) => {
              entries.forEach((entry) => {
                // sendRequestsClickToPlay(entry, observer);
                setTimeout(() => {
                  sendRequestsClickToPlay(entry, observer);
                }, clickToPlayRequestAdTime * 1e3);
              });
            }, options);
            observer.observe(vidsrv_content_video);
          }
        }

        function handleUserInteraction(event) {
          if (!event) return;

          const targetClassList = event.target ? event.target.classList : null;
          const currentTargetClassList = event.currentTarget
            ? event.currentTarget.classList
            : null;

          if (
            (targetClassList &&
              targetClassList.contains("vjs-icon-placeholder")) ||
            (targetClassList && targetClassList.contains("vjs-volume-panel")) ||
            (currentTargetClassList &&
              currentTargetClassList.contains("vjs-volume-panel") &&
              isUserWantSound)
          ) {
            tmsrv_player.muted(!tmsrv_player.muted());
          } else {
            if (!isUserInteractedwithPageOrNot && tmsrv_player) {
              if (CheckPlayerMode() && isAdPlaying) {
                playerLogs && log("Ad is playing — .");

                if (
                  typeof adsManager !== "undefined" &&
                  typeof adsManager.getAdPaused === "function" &&
                  adsManager.getAdPaused()
                ) {
                  playerLogs && log("Ad is paused — resuming ad playback.");
                  // adsManager.resume(); // Resume paused ad
                  return;
                } else {
                  playerLogs && log("Ad is paused — resuming ad playback.");
                  return;
                }
              }

              playerLogs && log("Ad is paused — .");

              if (_t.aDomain === "www.idntimes.com") {
                if (!playerCameToView) {
                  playerLogs && log("Player came to view — unmuting.");
                  return;
                }
              }
              isUserInteractedwithPageOrNot = true;
              tmsrv_player.volume(0);
              tmsrv_player.volume(volumePageInteraction);

              if (tmsrv_player.muted()) {
                tmsrv_player.muted(false);

                if (_t._u && typeof _t._u.tevt === "function") {
                  _t._u.tevt({
                    event: "soundOn",
                    id: _t.adUnitID,
                    pid: _t.pid,
                    value: "PageInteraction",
                  });
                }
              }

              if (CheckPlayerMode() && isAdPlaying) {
                if (
                  typeof adsManager !== "undefined" &&
                  typeof adsManager.getAdPaused === "function" &&
                  adsManager.getAdPaused()
                ) {
                  playerLogs && log("Ad is paused — resuming ad playback.");
                  adsManager.resume(); // Resume paused ad
                  return;
                } else {
                  return;
                }
              }

              tmsrv_player
                .play()
                .then(() => {
                  if (!tmsrv_player.muted() && !tmsrv_player.paused()) {
                    if (_t.aDomain === "www.idntimes.com") {
                      if (playerCameToView) {
                        playerLogs &&
                          log("Player with sound succeeded. Removing events.");
                        removeInteractionEvents();
                      }
                    } else {
                      playerLogs &&
                        log("Player with sound succeeded. Removing events.");
                      removeInteractionEvents();
                    }
                  } else {
                    playerLogs &&
                      console.warn(
                        "Playback started, but still muted or paused.",
                      );
                  }
                })
                .catch((error) => {
                  if (error.name === "AbortError") {
                    console.warn("Play request was aborted — safe to ignore.");
                    return;
                  }
                  playerLogs && console.error("Video playback failed:", error);

                  // 🔁 Retry muted playback
                  if (tmsrv_player.paused()) {
                    tmsrv_player.muted(true);
                    runEventChecksInPlayer();
                    tmsrv_player
                      .play()
                      .then(() => {
                        isUserInteractedwithPageOrNot = false;
                        playerLogs &&
                          log("Muted autoplay succeeded after error.");
                      })
                      .catch((err) => {
                        playerLogs &&
                          console.error("Muted retry also failed:", err);
                        isUserInteractedwithPageOrNot = false;
                      });
                  } else {
                    playerLogs && log("player already running");
                  }
                });
            }
          }
        }

        function removeInteractionEvents() {
          [
            "touchstart",
            "touchend",
            "touchmove",
            "pointerdown",
            "mousedown",
            "click",
            "dblclick",
          ].forEach((eventType) => {
            document.removeEventListener(eventType, handleUserInteraction);
          });
          playerLogs && log("events removed");
        }

        const pointerEventsList = [
          "gotpointercapture",
          "lostpointercapture",
          "pointerdown",
          "pointermove",
          "pointerup",
          "pointercancel",
          "pointerenter",
          "pointerleave",
          "pointerout",
          "pointerover",
        ];

        function isPointerEvent(eventType) {
          return pointerEventsList.includes(eventType);
        }

        function convertPointerToTouch(eventType) {
          switch (eventType) {
            case "pointerdown":
              return "touchstart";
            case "pointermove":
              return "touchmove";
            case "pointerup":
              return "touchend";
            case "pointercancel":
              return "touchcancel";
          }
        }

        function convertPointerToMouse(eventType) {
          switch (eventType) {
            case "pointerdown":
            case "pointermove":
            case "pointerup":
            case "pointerout":
            case "pointerleave":
            case "pointerenter":
            case "pointerover":
              return eventType.replace("pointer", "mouse");
          }
        }

        function runEventChecksInPlayer() {
          if (
            _t._p.aesthetics.unMuteOnEvents &&
            isMobile &&
            ((userConsent && userSession === "Yes") ||
              (userConsent && userSession === "x") ||
              !userConsent)
          ) {
            const interactionEvents = ["pointerdown", "pointerup", "click"];
            const listenerOptions = { capture: true, passive: false };
            if (isIOS) {
              interactionEvents.forEach((eventType) => {
                document.addEventListener(
                  eventType,
                  handleUserInteraction,
                  listenerOptions,
                );
              });
            } else if (isAndroid) {
              const androidEvents = ["pointerdown", "pointerup", "click"];
              androidEvents.forEach((eventType) => {
                document.addEventListener(
                  eventType,
                  handleUserInteraction,
                  listenerOptions,
                );
              });
            }
          }
          if (
            _t._p.aesthetics.unMuteOnEvents &&
            !isMobile &&
            ((userConsent && userSession === "Yes") ||
              (userConsent && userSession === "x") ||
              !userConsent)
          ) {
            if (
              _t._p.aesthetics.unMuteEvents.includes("on_page_cilck") ||
              _t._p.aesthetics.unMuteEvents.includes("on_double_click")
            ) {
              document.addEventListener("click", handleUserInteraction);
              document.addEventListener("dblclick", handleUserInteraction);
            }
            if (
              _t._p.aesthetics.unMuteEvents.includes("on_mouse_down") ||
              _t._p.aesthetics.unMuteEvents.includes("on_pointer_down")
            ) {
              document.addEventListener("mousedown", handleUserInteraction);
              document.addEventListener("pointerdown", handleUserInteraction);
            }
            if (_t._p.aesthetics.unMuteEvents.includes("on_keyboard_click")) {
              document.addEventListener("keypress", handleUserInteraction);
            }
            if (_t._p.aesthetics.unMuteEvents.includes("on_touchStart")) {
              document.addEventListener("touchstart", handleUserInteraction);
            }
            if (_t._p.aesthetics.unMuteEvents.includes("on_hover") && false) {
              document.addEventListener("mouseover", handleUserInteraction);
            }
            if (_t._p.aesthetics.unMuteEvents.includes("on_scroll") && false) {
              document.addEventListener("scroll", handleUserInteraction);
            }
          }
        }

        runEventChecksInPlayer();

        /**
         * NOTE:
         * Ad serving logic (IMA + VAST).
         * Not intended for edits.
         * Changes may break ad delivery & revenue.
         */

        if (adsState === "breakingAds") {
          playerLogs && log("Breaking Ads Serving...");

          const config = isMobile ? _t._p.config.mobileAdConfig : _t._p.config;

          const MAX_RETRIES =
            config.waterfallRetry_Slot === 0
              ? 1 / 0
              : config.waterfallRetry_Slot - 1;

          const ERROR_LIMIT =
            config.errorLimit_waterfallRetry === 0
              ? 1 / 0
              : config.errorLimit_waterfallRetry;

          var AD_TIMEOUT = config.delayBetweenAds;
          var maxAdsPerSlot = config.maxAdsPerSlot;
          var maxAdsPerPlayer = config.totalAdsPerPlayerLoad;

          var retryCount = 0;
          var errorCount = 0;
          var timeoutFlag = false;

          let totalAdsPerSlot = 0;
          let totalAdsPerPlayer = 0;

          let isWaitingForAdTimeout = false;

          function handleVastTimeout() {
            timeoutFlag = true;
          }

          function handleVastLoadError(depth = 0) {
            let playerSound = !tmsrv_player.muted();

            function canRetry() {
              return (
                errorCount < ERROR_LIMIT &&
                retryCount < MAX_RETRIES &&
                totalAdsPerPlayer < maxAdsPerPlayer &&
                !timeoutFlag
              );
            }

            function canRequest() {
              return (
                (tmsrv_player.paused() && continueReqOnPause) ||
                !tmsrv_player.paused()
              );
            }

            function retryRecursive(level) {
              if (!canRetry()) {
                setTimeout(function () {
                  if (totalAdsPerSlot <= maxAdsPerSlot) {
                    errorCount = 0;
                    retryCount = 0;
                    totalAdsPerSlot = 0;

                    setTimeout(function () {
                      if (canRequest()) {
                        requestAds(playerSound);
                      }
                    }, 500);
                  }
                }, AD_TIMEOUT * 1e3);
                return;
              }

              retryCount++;

              setTimeout(function () {
                handleVastTimeout();

                if (canRequest()) {
                  requestAds(playerSound);

                  if (level < MAX_RETRIES) {
                    retryRecursive(level + 1);
                  }
                }
              }, 500);
            }

            retryRecursive(depth);
          }

          function getAdPlacement(demand, isPrerollReq) {
            if (demand.preRoll && demand.midRoll) {
              return isPrerollReq ? "preRoll" : "midRoll";
            }
            if (demand.preRollAndMidRoll) return "preRollAndMidRoll";
            if (demand.preRoll) return "preRoll";
            if (demand.midRoll) return "midRoll";
            return "preRoll";
          }

          function requestAds(playerSound = false) {
            let externalVast0 = _t.vast0 || "";
            let externalVast1 = _t.vast0 || "";

            let configHere = isMobile
              ? _t._p.config.mobileAdConfig
              : _t._p.config;

            let internalVast0 = configHere.vast_mute || "";
            let internalVast1 = configHere.vastTag || "";

            let adTagHere = "";
            let isExternal = false;

            if (playerSound) {
              adTagHere = externalVast1 || internalVast1;
              isExternal = !!externalVast1;
            } else {
              adTagHere = externalVast0 || internalVast0;
              isExternal = !!externalVast0;
            }

            if (!adTagHere) {
              playerLogs && log("No valid VAST URL found.");
              return;
            }

            if (isExternal) {
              const ts = Date.now();
              adTagHere = adTagHere.replace("[CACHE_BUSTER]", ts);

              const placement = getAdPlacement(
                _t.adUnitData.demand,
                isPrerollReq,
              );
              adTagHere = adTagHere.replace("[AD_PLACEMENT]", placement);
            }

            if (isPlayerReady) {
              tmsrv_player.ima.changeAdTag("");
              tmsrv_player.ima.changeAdTag(adTagHere);
              tmsrv_player.ima.requestAds(autoPlay);
            }

            let eventName = isMobile
              ? playerSound
                ? "mvastReqAud"
                : "mvastReqMute"
              : playerSound
                ? "dskVastReqAud"
                : "dskvastReqMute";

            if (_t._u && typeof _t._u.tevt === "function" && !isCreative) {
              // tracking intentionally left commented
            }
          }

          function loadVastTag() {
            let adTagHere = "";

            if (clickToPlayRequestAd) {
              adTagHere =
                _t.vast0 || (isMobile ? config.vastTag : _t._p.config.vastTag);
            }

            tmsrv_player.on("playing", updateButtonDisplay);
            tmsrv_player.ima({
              id: "content_video",
              adTagUrl: adTagHere,
              vpa: "auto",
              adsRenderingSettings: { enablePreloading: true },
            });
          }

          tmsrv_player.on("adserror", function (event) {
            const errorCode = event.data.AdError.data.errorCode;

            if (![303, 1009, 1010].includes(errorCode)) {
              errorCount++;
              if (_t._u && typeof _t._u.tevt === "function") {
                _t._u.tevt({
                  event: "vastErr",
                  id: _t.adUnitID,
                  pid: _t.pid,
                  value: errorCode,
                });
              }
            }

            handleVastLoadError();
          });

          tmsrv_player.on("adend", function () {
            imageOverlay.style.opacity = 1;
            overlayContainer.style.opacity = 1;
            videoElement.style.opacity = 1;

            isAdPlaying = false;
            hideOverlay();
            tmsrv_player.controls(true);

            totalAdsPerSlot++;
            totalAdsPerPlayer++;

            function scheduleNextAd() {
              if (totalAdsPerPlayer >= maxAdsPerPlayer) return;

              isWaitingForAdTimeout = true;

              setTimeout(
                function () {
                  if (
                    ((tmsrv_player.paused() && continueReqOnPause) ||
                      !tmsrv_player.paused()) &&
                    totalAdsPerPlayer < maxAdsPerPlayer
                  ) {
                    requestAds(!tmsrv_player.muted());
                  }
                  isWaitingForAdTimeout = false;
                },
                totalAdsPerSlot < maxAdsPerSlot ? 200 : AD_TIMEOUT * 1e3,
              );
            }

            scheduleNextAd();
          });

          tmsrv_player.ready(function () {
            isPlayerReady = true;

            if (
              playerState === "floating" &&
              floatingType === "ribbonTransition"
            ) {
              resizeRibbonVideo();
            }

            loadVastTag();
            tmsrv_player.pause();

            if (clickToPlay && userSession === "Yes") {
              startPlayer(true);
            }

            showOverlayStart();
          });
        } else if (adsState === "slots") {
          playerLogs && log("Ad Slots Serving...");

          const config = isMobile ? _t._p.config.mobileAdConfig : _t._p.config;
          const midRollCfg = config.midRollSlots || [];
          const preRollCfg = config.preRollSlots || [];

          const MAX_RETRIES =
            config.waterfallRetry_Slot === 0
              ? 1 / 0
              : config.waterfallRetry_Slot - 1;

          const ERROR_LIMIT =
            config.errorLimit_waterfallRetry === 0
              ? 1 / 0
              : config.errorLimit_waterfallRetry;

          let maxAds = 0;
          let maxAdsPerSlot = 0;
          var errorCount = 0;
          var retryCount = 0;
          var timeoutFlag = false;

          let currentTiming = null;
          const slotCounts = {};

          const firedBreaks = new Set();
          const timedOutBreaks = new Set();

          function requestAds(playerSound = false) {
            if (isPlayerReady) {
              tmsrv_player.ima.requestAds(autoPlay);
            }

            let eventName = "";
            if (isMobile) {
              eventName = playerSound ? "mvastReqAud" : "mvastReqMute";
            } else {
              eventName = playerSound ? "dskVastReqAud" : "dskvastReqMute";
            }

            let eventJson = {
              event: eventName,
              id: _t.adUnitID,
              pid: _t.pid,
              value: 1,
            };

            if (_t._u && typeof _t._u.tevt === "function" && !isCreative) {
              // _t._u.tevt(eventJson);
            }

            if (_t._u && typeof _t._u.tevt === "function" && !isCreative) {
              let json = {
                event: isPrerollReq ? "prerollReq" : "midrollReq",
                id: _t.adUnitID,
                pid: _t.pid,
                value: 1,
              };
              // _t._u.tevt(json);
            }
          }

          function handleVastLoadError(depth = 0) {
            let playerSound = !tmsrv_player.muted();

            function canRetry() {
              return (
                errorCount < ERROR_LIMIT &&
                retryCount < MAX_RETRIES &&
                !timeoutFlag
              );
            }

            function shouldRequest() {
              return (
                (tmsrv_player.paused() && continueReqOnPause) ||
                !tmsrv_player.paused()
              );
            }

            function retryRecursive(level) {
              if (!canRetry()) {
                playerLogs && log("waiting for next slot ");
                errorCount = 0;
                retryCount = 0;
                return;
              }

              retryCount++;

              setTimeout(function () {
                if (!shouldRequest()) return;

                if (timeoutFlag) {
                  playerLogs && log("timeout reached ");
                  return;
                }

                requestAds(playerSound);

                if (level < MAX_RETRIES) {
                  retryRecursive(level + 1);
                }
              }, 500);
            }

            retryRecursive(depth);
          }

          function triggerMidroll(timing) {
            playerLogs && log(`[ADS][MIDROLL] firing slot at ${timing}s`);
            requestAds(!tmsrv_player.muted());
          }

          function loadVastTag() {
            let externalVast0 = _t.vast0 || "";
            let adTagHere = "";

            if (!clickToPlayRequestAd && !isPrerollEn) {
              adTagHere = "";
            } else {
              if (externalVast0) {
                adTagHere = externalVast0;
                isExternal = true;
              } else {
                adTagHere = isMobile ? config.vastTag : _t._p.config.vastTag;
              }
            }

            var options = {
              id: "content_video",
              adTagUrl: adTagHere,
              vpa: "auto",
              adsRenderingSettings: {
                enablePreloading: true,
              },
            };

            tmsrv_player.on("playing", updateButtonDisplay);
            tmsrv_player.ima(options);
          }

          function processMidrollSlots(index, nowSec) {
            if (index >= midRollCfg.length) return;

            const slot = midRollCfg[index];
            const t = slot.adBreakTimings;
            const limit = t + slot.adTimeout;

            if (nowSec === t && !firedBreaks.has(t)) {
              playerLogs && log(`[MAX-ADS][${slot.maxAds}]`);
              timeoutFlag = false;
              maxAds = 0;
              errorCount = 0;
              retryCount = 0;
              maxAdsPerSlot = slot.maxAds;
              firedBreaks.add(t);
              triggerMidroll(t);
            }

            if (nowSec >= limit && !timedOutBreaks.has(t)) {
              timedOutBreaks.add(t);
            }

            processMidrollSlots(index + 1, nowSec);
          }

          tmsrv_player.on("timeupdate", () => {
            if (CheckPlayerMode()) {
              tmsrv_player.pause();
            }

            const nowSec = Math.floor(tmsrv_player.currentTime());
            processMidrollSlots(0, nowSec);
          });

          tmsrv_player.on("adserror", function (event) {
            const errorCode = event.data.AdError.data.errorCode;

            if (errorCode !== 303 && errorCode !== 1009 && errorCode !== 1010) {
              errorCount++;

              if (_t._u && typeof _t._u.tevt === "function") {
                let json = {
                  event: "vastErr",
                  id: _t.adUnitID,
                  pid: _t.pid,
                  value: errorCode,
                };
                _t._u.tevt(json);
              }
            }

            handleVastLoadError();
          });

          tmsrv_player.on("adend", function () {
            imageOverlay.style.opacity = 1;
            overlayContainer.style.opacity = 1;
            videoElement.style.opacity = 1;

            tmsrv_player.controls(true);

            function chainAds() {
              if (maxAds < maxAdsPerSlot) {
                requestAds(!tmsrv_player.muted());
                chainAds();
              }
            }

            chainAds();

            isAdPlaying = false;
            hideOverlay();

            if ((floatingOnlyOnAd || forceFloatOnAd) && floating) {
              stopFloating();
              isContainerFloating = false;
            }

            if (forceFloatOnAd) {
              hasFloatingPlayerClosed = false;
            }
          });

          tmsrv_player.on("contentchanged", () => {
            timeoutFlag = false;
            retryCount = 0;
            errorCount = 0;
            firedBreaks.clear();
            timedOutBreaks.clear();

            tmsrv_player.pause();
            setTimeout(function () {
              tmsrv_player.addClass("vjs-waiting");
            }, 1e3);

            tmsrv_player.getChild("loadingSpinner").show();
            hideOverlay();
            startPlayer();

            tmsrv_player.ads.endLinearAdMode();

            buttonsAdded = false;
            skipContentButton.style.display = "none";
            stayContentButton.style.display = "none";
          });

          tmsrv_player.ready(() => {
            isPlayerReady = true;

            if (
              playerState === "floating" &&
              floatingType === "ribbonTransition"
            ) {
              resizeRibbonVideo();
            }

            loadVastTag();

            setTimeout(() => {
              timeoutFlag = true;
            }, preRollCfg.adTimeout * 1e3);

            tmsrv_player.pause();

            if (clickToPlay && userSession === "Yes") {
              startPlayer(true);
            }

            showOverlayStart();

            var adOverlay = document.querySelector(".vjs-playlist-ad-overlay");
            if (adOverlay) adOverlay.style.display = "none";

            const adContainer = _t._u.D.getElementById(
              "vidsrv_content_video_ima-ad-container",
            );

            if (adContainer) {
              adContainer.style.zIndex = "2147483647";
            }

            const placeHolder = document.getElementById("vidsrv_placeholder");
            if (placeHolder) {
              const adjVal = isMobile ? 0 : 6.5;

              const resizeObserver = new ResizeObserver((entries) => {
                for (let entry of entries) {
                  const h = entry.contentRect.height;
                  if (h > 0) {
                    placeHolder.style.minHeight = `${h + adjVal}px`;
                    resizeObserver.disconnect();
                  }
                }
              });

              resizeObserver.observe(placeHolder);
            }
          });

          tmsrv_player.on("ads-manager", function (response) {
            try {
              adsManager = response.adsManager;

              adsManager.addEventListener(
                google.ima.AdEvent.Type.LOADED,
                function () {
                  tmsrv_player.controls(true);
                  tmsrv_player.getChild("loadingSpinner").hide();

                  if (_t._u && typeof _t._u.tevt === "function") {
                    _t._u.tevt({
                      event: "fillAdReq",
                      id: _t.adUnitID,
                      pid: _t.pid,
                      value: 1,
                    });
                  }
                },
              );

              adsManager.addEventListener(
                google.ima.AdEvent.Type.STARTED,
                function (event) {
                  isAdPlaying = true;
                  maxAds++;
                  hideShareContainer();
                  hideOverlay();
                },
              );

              adsManager.addEventListener(
                google.ima.AdEvent.Type.COMPLETE,
                function () {
                  isAdPlaying = false;
                  setTimeout(function () {
                    if (tmsrv_player.paused()) {
                      handlePlayback();
                    }
                  }, 1e3);

                  if (_t._u && typeof _t._u.tevt === "function") {
                    _t._u.tevt({
                      event: "completed",
                      id: _t.adUnitID,
                      pid: _t.pid,
                      value: 1,
                    });
                  }
                },
              );
            } catch (err) {
              playerLogs && log("something wrong", err);
            }
          });
        }

        function resumeContent() {
          if (tmsrv_player.paused()) {
            if (CheckPlayerMode() && isAdPlaying) {
              if (tmsrv_player.muted()) {
                tmsrv_player.muted(false);
                playerLogs && log("Unmuted during ad mode, but not playing.");
              } else {
                playerLogs &&
                  log("Player is paused and in ad mode. No action taken.");
              }
            } else {
              tmsrv_player
                .play()
                .then(() => {
                  if (!tmsrv_player.muted() && !tmsrv_player.paused()) {
                    playerLogs &&
                      log("Playback with sound succeeded. Removing events.");
                    removeInteractionEvents();
                  } else {
                    console.warn(
                      "Playback started, but still muted or paused.",
                    );
                  }
                })
                .catch((error) => {
                  if (error.name === "AbortError") {
                    console.warn("Play request was aborted — safe to ignore.");
                    return;
                  }
                  playerLogs && console.error("Video playback failed:", error);
                  if (tmsrv_player.paused()) {
                    tmsrv_player.muted(true);
                    runEventChecksInPlayer();
                    tmsrv_player
                      .play()
                      .then(() => {
                        isUserInteractedwithPageOrNot = false;
                        playerLogs &&
                          log("Muted autoplay succeeded after error.");
                      })
                      .catch((err) => {
                        playerLogs &&
                          console.error("Muted retry also failed:", err);
                        isUserInteractedwithPageOrNot = false;
                      });
                  } else {
                    playerLogs && log("Player is already running.");
                  }
                });
            }
          }
        }

        tmsrv_player.on("error", function () {
          var err = tmsrv_player.error();

          function retryPlayback() {
            console.warn("Retrying after 30 seconds...");
            if (
              err &&
              (err.code === 3 || err.code === 4) &&
              tmsrv_player.playlist &&
              typeof tmsrv_player.playlist.next === "function"
            ) {
              tmsrv_player.playlist.next();
            }
            resumeContent();
          }

          switch (err && err.code) {
            case 1: // MEDIA_ERR_ABORTED
              console.warn("Media aborted—retrying in 30 seconds.");
              setTimeout(retryPlayback, 3e4);
              break;
            case 2: // MEDIA_ERR_NETWORK
              console.warn("Network error—retrying in 30 seconds.");
              setTimeout(retryPlayback, 3e4);
              break;
            case 3: // MEDIA_ERR_DECODE
              console.warn("Decode error—retrying in 30 seconds.");
              setTimeout(retryPlayback, 3e4);
              break;
            case 4: // MEDIA_ERR_SRC_NOT_SUPPORTED
              console.warn("Source not supported—retrying in 30 seconds.");
              setTimeout(retryPlayback, 3e4);
              break;
            default:
              console.warn("Unknown media error—retrying in 30 seconds.", err);
              setTimeout(retryPlayback, 3e4);
          }

          if (err && err.message && err.message.includes("ads-midroll-error")) {
            console.warn("Midroll ad error—retrying in 3 seconds.");
            setTimeout(retryPlayback, 3e3);
          }
        });

        if (playerState === "breakingAds") {
          setTimeout(function () {
            handleVastTimeout();
          }, AD_TIMEOUT * 1e3);
        }

        tmsrv_player.pause();

        if (!clickToPlay) {
          setTimeout(function () {
            tmsrv_player.addClass("vjs-waiting");
            hideOverlay();
          }, 1e3);
        }
      }
    };
    _t._u.D.body.appendChild(script1);
  };
}
