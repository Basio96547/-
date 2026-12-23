var e=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports);(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var t=e((e=>{function t(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function ee(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,te||(te=!0,ae());else{var t=n(l);t!==null&&C(ee,t.startTime-e)}}}var te=!1,ne=-1,x=5,re=-1;function S(){return g?!0:!(e.unstable_now()-re<x)}function ie(){if(g=!1,te){var t=e.unstable_now();re=t;var i=!0;try{e:{m=!1,h&&(h=!1,v(ne),ne=-1),p=!0;var a=f;try{t:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&S());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break t}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&C(ee,u.startTime-t),i=!1}}break e}finally{d=null,f=a,p=!1}i=void 0}}finally{i?ae():te=!1}}}var ae;if(typeof y==`function`)ae=function(){y(ie)};else if(typeof MessageChannel<`u`){var oe=new MessageChannel,se=oe.port2;oe.port1.onmessage=ie,ae=function(){se.postMessage(null)}}else ae=function(){_(ie,0)};function C(t,n){ne=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):x=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(ne),ne=-1):h=!0,C(ee,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,te||(te=!0,ae()))),r},e.unstable_shouldYield=S,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),n=e(((e,n)=>{n.exports=t()})),r=e((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.for(`react.view_transition`),m=Symbol.iterator,h={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},g=Object.assign,_={};function v(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}v.prototype.isReactComponent={},v.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},v.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function y(){}y.prototype=v.prototype;function b(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}var ee=b.prototype=new y;ee.constructor=b,g(ee,v.prototype),ee.isPureReactComponent=!0;var te=Array.isArray;function ne(){}var x={H:null,A:null,T:null,S:null},re=Object.prototype.hasOwnProperty;function S(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function ie(e){return typeof e==`object`&&!!e&&e.$$typeof===t}var ae=/\/+/g;function oe(e,t){return typeof e==`object`&&e&&e.key!=null?function(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}(``+e.key):t.toString(36)}function se(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(ne,ne):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function C(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,C(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+oe(e,0):a,te(o)?(i=``,c!=null&&(i=c.replace(ae,`$&/`)+`/`),C(o,r,i,``,function(e){return e})):o!=null&&(ie(o)&&(o=function(e,t){return S(e.type,t,e.props)}(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(ae,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(te(e))for(var u=0;u<e.length;u++)a=e[u],s=l+oe(a,u),c+=C(a,r,i,s,o);else if(typeof(u=function(e){return typeof e!=`object`||!e?null:typeof(e=m&&e[m]||e[`@@iterator`])==`function`?e:null}(e))==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+oe(a,u++),c+=C(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return C(se(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function ce(e,t,n){if(e==null)return e;var r=[],i=0;return C(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function le(e){if(e._status===-1){var t=(0,e._result)();t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n,t.status===void 0&&(t.status=`fulfilled`,t.value=n))},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n,t.status===void 0&&(t.status=`rejected`,t.reason=n))}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var ue=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)};function de(e){var t=x.T,n={};n.types=t===null?null:t.types,x.T=n;try{var r=e(),i=x.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(ne,ue)}catch(e){ue(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),x.T=t}}function fe(e){var t=x.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else de(fe.bind(null,e))}var pe={map:ce,forEach:function(e,t,n){ce(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return ce(e,function(){t++}),t},toArray:function(e){return ce(e,function(e){return e})||[]},only:function(e){if(!ie(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=pe,e.Component=v,e.Fragment=r,e.Profiler=a,e.PureComponent=b,e.StrictMode=i,e.Suspense=l,e.ViewTransition=p,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=x,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return x.H.useMemoCache(e)}},e.addTransitionType=fe,e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=g({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!re.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return S(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)re.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps)i[r]===void 0&&(i[r]=o[r]);return S(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=ie,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:le}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=de,e.unstable_useCacheRefresh=function(){return x.H.useCacheRefresh()},e.use=function(e){return x.H.use(e)},e.useActionState=function(e,t,n){return x.H.useActionState(e,t,n)},e.useCallback=function(e,t){return x.H.useCallback(e,t)},e.useContext=function(e){return x.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return x.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return x.H.useEffect(e,t)},e.useEffectEvent=function(e){return x.H.useEffectEvent(e)},e.useId=function(){return x.H.useId()},e.useImperativeHandle=function(e,t,n){return x.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return x.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return x.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return x.H.useMemo(e,t)},e.useOptimistic=function(e,t){return x.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return x.H.useReducer(e,t,n)},e.useRef=function(e){return x.H.useRef(e)},e.useState=function(e){return x.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return x.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return x.H.useTransition()},e.version=`19.3.1`})),i=e(((e,t)=>{t.exports=r()})),a=e((e=>{var t=i();function n(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function r(){}var a={d:{f:r,r:function(){throw Error(n(522))},D:r,C:r,L:r,m:r,X:r,S:r,M:r},p:0,findDOMNode:null},o=Symbol.for(`react.portal`),s=Symbol.for(`react.recoverable`),c=Symbol.for(`react.optimistic_key`),l=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function u(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=a,e.browser=function(e){return{$$typeof:s,_reason:e}},e.createPortal=function(e,t){var r=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(n(299));return function(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:o,key:r==null?null:r===c?c:``+r,children:e,containerInfo:t,implementation:n}}(e,t,null,r)},e.flushSync=function(e){var t=l.T,n=a.p;try{if(l.T=null,a.p=2,e)return e()}finally{l.T=t,a.p=n,a.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,a.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&a.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin),i=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?a.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:i,fetchPriority:o}):n===`script`&&a.d.X(e,{crossOrigin:r,integrity:i,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`){if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=u(t.as,t.crossOrigin);a.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}}else t??a.d.M(e)}},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin);a.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`){if(t){var n=u(t.as,t.crossOrigin);a.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}else a.d.m(e)}},e.requestFormReset=function(e){a.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return l.H.useFormState(e,t,n)},e.useFormStatus=function(){return l.H.useHostTransitionStatus()},e.version=`19.3.1`})),o=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=a()})),s=e((e=>{var t=n(),r=i(),a=o();function s(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function c(e){for(var t=e,n=t;n&&!n.alternate;)(t=n).flags&4098&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function l(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function u(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function d(e){if(c(e)!==e)throw Error(s(188))}function f(e){var t=e.alternate;if(!t){if((t=c(e))===null)throw Error(s(188));return t===e?e:null}for(var n=e,r=t;;){var i=n.return;if(i===null)break;var a=i.alternate;if(a===null){if((r=i.return)!==null){n=r;continue}break}if(i.child===a.child){for(a=i.child;a;){if(a===n)return d(i),e;if(a===r)return d(i),t;a=a.sibling}throw Error(s(188))}if(n.return!==r.return)n=i,r=a;else{for(var o=!1,l=i.child;l;){if(l===n){o=!0,n=i,r=a;break}if(l===r){o=!0,r=i,n=a;break}l=l.sibling}if(!o){for(l=a.child;l;){if(l===n){o=!0,n=a,r=i;break}if(l===r){o=!0,r=a,n=i;break}l=l.sibling}if(!o)throw Error(s(189))}}if(n.alternate!==r)throw Error(s(190))}if(n.tag!==3)throw Error(s(188));return n.stateNode.current===n?e:t}function p(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if((t=p(e))!==null)return t;e=e.sibling}return null}function m(e,t,n,r,i,a){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,r,i,a)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&m(e.child,t,n,r,i,a))return!0;e=e.sibling}return!1}function h(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function g(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),e.tag!==3&&e.tag!==5&&e.tag!==27);)e=e.return;return t}function _(e){var t=[null,null],n=h(e);return n===null||v(t,e,n.child,{foundSelf:!1}),t}function v(e,t,n,r){for(;n!==null;){if(n===t)r.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(r.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&v(e,t,n.child,r))return!0;n=n.sibling}return!1}function y(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(s(559))}}var b=null,ee=null;function te(e,t,n){return e===n||e===t&&(b=e,!0)}function ne(e,t,n){return e===n?(ee=e,!1):e===t&&(ee!==null&&(b=e),!0)}function x(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function re(e,t,n){for(var r=0,i=e;i;i=n(i))r++;i=0;for(var a=t;a;a=n(a))i++;for(;0<r-i;)e=n(e),r--;for(;0<i-r;)t=n(t),i--;for(;r--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var S=Object.assign,ie=Symbol.for(`react.element`),ae=Symbol.for(`react.transitional.element`),oe=Symbol.for(`react.portal`),se=Symbol.for(`react.fragment`),C=Symbol.for(`react.strict_mode`),ce=Symbol.for(`react.profiler`),le=Symbol.for(`react.consumer`),ue=Symbol.for(`react.context`),de=Symbol.for(`react.forward_ref`),fe=Symbol.for(`react.suspense`),pe=Symbol.for(`react.suspense_list`),w=Symbol.for(`react.memo`),me=Symbol.for(`react.lazy`),he=Symbol.for(`react.activity`),ge=Symbol.for(`react.legacy_hidden`),_e=Symbol.for(`react.memo_cache_sentinel`),ve=Symbol.for(`react.view_transition`),ye=Symbol.for(`react.recoverable`),be=Symbol.iterator;function xe(e){return typeof e!=`object`||!e?null:typeof(e=be&&e[be]||e[`@@iterator`])==`function`?e:null}var Se=Symbol.for(`react.client.reference`);function Ce(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===Se?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case se:return`Fragment`;case ce:return`Profiler`;case C:return`StrictMode`;case fe:return`Suspense`;case pe:return`SuspenseList`;case he:return`Activity`;case ve:return`ViewTransition`}if(typeof e==`object`)switch(e.$$typeof){case oe:return`Portal`;case ue:return e.displayName||`Context`;case le:return(e._context.displayName||`Context`)+`.Consumer`;case de:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``)===``?`ForwardRef`:`ForwardRef(`+e+`)`;case w:return(t=e.displayName||null)===null?Ce(e.type)||`Memo`:t;case me:t=e._payload,e=e._init;try{return Ce(e(t))}catch{}}return null}var we=Array.isArray,T=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,E=a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Te={pending:!1,data:null,method:null,action:null},Ee=[],et=-1;function tt(e){return{current:e}}function D(e){0>et||(e.current=Ee[et],Ee[et]=null,et--)}function O(e,t){et++,Ee[et]=e.current,e.current=t}var nt=tt(null),rt=tt(null),it=tt(null),at=tt(null);function ot(e,t){switch(O(it,t),O(rt,e),O(nt,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?ib(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=ib(t),e=ab(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}D(nt),O(nt,e)}function st(){D(nt),D(rt),D(it)}function ct(e){var t=e.memoizedState;t!==null&&(_5._currentValue=t.memoizedState,O(at,e)),t=nt.current;var n=ab(t,e.type);t!==n&&(O(rt,e),O(nt,n))}function lt(e){rt.current===e&&(D(nt),D(rt)),at.current===e&&(D(at),_5._currentValue=Te)}var ut,dt;function ft(e){if(ut===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);ut=t&&t[1]||``,dt=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+ut+e+dt}var pt=!1;function mt(e,t){if(!e||pt)return``;pt=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}n=!1;try{var i=Object.getOwnPropertyDescriptor(e.prototype,`props`);Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),n=!0,new e}finally{n&&(i===void 0?delete e.prototype.props:Object.defineProperty(e.prototype,"props",i))}}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{pt=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?ft(n):``}function ht(e,t){switch(e.tag){case 26:case 27:case 5:return ft(e.type);case 16:return ft(`Lazy`);case 13:return e.child!==t&&t!==null?ft(`Suspense Fallback`):ft(`Suspense`);case 19:return ft(`SuspenseList`);case 0:case 15:return mt(e.type,!1);case 11:return mt(e.type.render,!1);case 1:return mt(e.type,!0);case 31:return ft(`Activity`);case 30:return ft(`ViewTransition`);default:return``}}function gt(e){try{var t=``,n=null;do t+=ht(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var _t=Object.prototype.hasOwnProperty,vt=t.unstable_scheduleCallback,yt=t.unstable_cancelCallback,bt=t.unstable_shouldYield,xt=t.unstable_requestPaint,St=t.unstable_now,Ct=t.unstable_getCurrentPriorityLevel,wt=t.unstable_ImmediatePriority,Tt=t.unstable_UserBlockingPriority,Et=t.unstable_NormalPriority,en=t.unstable_LowPriority,tn=t.unstable_IdlePriority,nn=t.log,rn=t.unstable_setDisableYieldValue,an=null,on=null;function sn(e){if(typeof nn==`function`&&rn(e),on&&typeof on.setStrictMode==`function`)try{on.setStrictMode(an,e)}catch{}}var cn=Math.clz32?Math.clz32:function(e){return(e>>>=0)==0?32:31-(ln(e)/un|0)|0},ln=Math.log,un=Math.LN2,dn=256,fn=262144,pn=4194304;function mn(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 0x8000000:return 0x8000000;case 268435456:return 268435456;case 536870912:return 536870912;case 0x40000000:return 0;default:return e}}function hn(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&0x7ffffff;return s===0?(s=r&~a)===0?o===0?n||(n=r&~e)!==0&&(i=mn(n)):i=mn(o):i=mn(s):(r=s&~a)===0?(o&=s)===0?n||(n=s&~e)!==0&&(i=mn(n)):i=mn(o):i=mn(r),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function gn(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function _n(e,t){t&8&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var r=31-cn(n),i=1<<r;t|=e[r],n&=~i}return t}function vn(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;default:return-1}}function yn(){var e=pn;return!((pn<<=1)&62914560)&&(pn=4194304),e}function bn(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function xn(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function Sn(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-cn(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&Cn(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function Cn(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-cn(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|0x40000000|n&261930}function wn(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-cn(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function Tn(e,t){var n=t&-t;return((n=n&42?1:En(n))&(e.suspendedLanes|t))===0?n:0}function En(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=0x8000000;break;default:e=0}return e}function er(e){return e&=-e,2<e?8<e?e&0x7ffffff?32:268435456:8:2}function tr(){var e=E.p;return e===0?(e=window.event)===void 0?32:a7(e.type):e}function nr(e,t){var n=E.p;try{return E.p=e,t()}finally{E.p=n}}var rr=Math.random().toString(36).slice(2),ir=`__reactFiber$`+rr,ar=`__reactProps$`+rr,or=`__reactContainer$`+rr,sr=`__reactEvents$`+rr,cr=`__reactListeners$`+rr,lr=`__reactHandles$`+rr,ur=`__reactResources$`+rr,dr=`__reactMarker$`+rr,fr=`__reactLoad$`+rr;function pr(e){delete e[ir],delete e[ar],delete e[cr],delete e[lr]}function mr(e){var t;if(t=e[ir])return t;for(var n=e.parentNode;n;){if(t=n[or]||n[ir]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=ax(e);e!==null;){if(n=e[ir])return n;e=ax(e)}return t}e=n,n=e.parentNode}return null}function hr(e){if(e=e[ir]||e[or]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function gr(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(s(33))}function _r(e){var t=e[ur];return t||=e[ur]={hoistableStyles:new Map,hoistableScripts:new Map}}function vr(e){e[dr]=!0}function yr(e){e[fr]=void 0}var br=new Set,xr={};function Sr(e,t){Cr(e,t),Cr(e+`Capture`,t)}function Cr(e,t){for(xr[e]=t,e=0;e<t.length;e++)br.add(t[e])}var wr=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),Tr={},Er={};function ei(e){return _t.call(Er,e)?!0:_t.call(Tr,e)?!1:wr.test(e)?Er[e]=!0:(Tr[e]=!0,!1)}var k=!1;function ti(){var e=k;return k=!1,e}function ni(e,t,n){if(ei(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,n)}}}function ri(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,n)}}function ii(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,r)}}function ai(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:case`object`:return e;default:return``}}function oi(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function si(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ci(e){if(!e._valueTracker){var t=oi(e)?`checked`:`value`;e._valueTracker=si(e,t,``+e[t])}}function li(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=oi(e)?e.checked?`true`:`false`:e.value),(e=r)!==n&&(t.setValue(e),!0)}var ui=/[\n"\\]/g;function di(e){return e.replace(ui,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function fi(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+ai(t)):e.value!==``+ai(t)&&(e.value=``+ai(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):mi(e,ai(n)):o===`number`&&e.value==t?mi(e,ai(e.value)):mi(e,ai(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+ai(s):e.removeAttribute(`name`)}function pi(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){ci(e);return}n=n==null?``:``+ai(n),t=t==null?n:``+ai(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),ci(e)}function mi(e,t){e.defaultValue!==``+t&&(e.defaultValue=``+t)}function hi(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+ai(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function gi(e,t,n){t!=null&&((t=``+ai(t))!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+ai(n)}function _i(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(s(92));if(we(r)){if(1<r.length)throw Error(s(93));r=r[0]}n=r}t=n??=``}n=ai(t),e.defaultValue=n,(r=e.textContent)===n&&r!==``&&r!==null&&(e.value=r),ci(e)}function vi(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var yi=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function bi(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||yi.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function xi(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(s(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``,k=!0);for(var i in t)r=t[i],t.hasOwnProperty(i)&&n[i]!==r&&(bi(e,i,r),k=!0)}else for(var a in t)t.hasOwnProperty(a)&&bi(e,a,t[a])}function Si(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var Ci=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`maskType`,`mask-type`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),wi=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Ti(e){return wi.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function Ei(){}var ea=null;function ta(e){return(e=e.target||e.srcElement||window).correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var na=null,ra=null;function ia(e){var t=hr(e);if(t&&(e=t.stateNode)){var n=e[ar]||null;switch(e=t.stateNode,t.type){case`input`:if(fi(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+di(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var i=r[ar]||null;if(!i)throw Error(s(90));fi(r,i.value,i.defaultValue,i.defaultValue,i.checked,i.defaultChecked,i.type,i.name)}}for(t=0;t<n.length;t++)(r=n[t]).form===e.form&&li(r)}break;case`textarea`:gi(e,n.value,n.defaultValue);break;case`select`:(t=n.value)!=null&&hi(e,!!n.multiple,t,!1)}}}var aa=!1;function oa(e,t,n){if(aa)return e(t,n);aa=!0;try{return e(t)}finally{if(aa=!1,(na!==null||ra!==null)&&(l4(),na&&(t=na,e=ra,ra=na=null,ia(t),e)))for(t=0;t<e.length;t++)ia(e[t])}}function sa(e,t){var n=e.stateNode;if(n===null)return null;var r=n[ar]||null;if(r===null)return null;switch(n=r[t],t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(s(231,t,typeof n));return n}var ca=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,la=!1;if(ca)try{var ua={};Object.defineProperty(ua,"passive",{get:function(){la=!0}}),window.addEventListener(`test`,ua,ua),window.removeEventListener(`test`,ua,ua)}catch{la=!1}var da=null,fa=null,pa=null;function ma(){if(pa)return pa;var e,t=fa,n=t.length,r,i=`value`in da?da.value:da.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return pa=i.slice(e,1<r?1-r:void 0)}function ha(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode)===0&&t===13&&(e=13):e=t,e===10&&(e=13),32<=e||e===13?e:0}function ga(){return!0}function _a(){return!1}function va(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?ga:_a,this.isPropagationStopped=_a,this}return S(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=ga)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=ga)},persist:function(){},isPersistent:ga}),t}var ya={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},ba=va(ya),xa=S({},ya,{view:0,detail:0}),Sa=va(xa),Ca,wa,Ta,Ea=S({},xa,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:uo,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==Ta&&(Ta&&e.type===`mousemove`?(Ca=e.screenX-Ta.screenX,wa=e.screenY-Ta.screenY):wa=Ca=0,Ta=e),Ca)},movementY:function(e){return`movementY`in e?e.movementY:wa}}),eo=va(Ea),to=va(S({},Ea,{dataTransfer:0})),no=va(S({},xa,{relatedTarget:0})),ro=va(S({},ya,{animationName:0,elapsedTime:0,pseudoElement:0})),io=va(S({},ya,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),ao=va(S({},ya,{data:0})),oo={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},so={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},co={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function lo(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=co[e])?!!t[e]:!1}function uo(){return lo}var fo=va(S({},xa,{key:function(e){if(e.key){var t=oo[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=ha(e))===13?`Enter`:String.fromCharCode(e):e.type===`keydown`||e.type===`keyup`?so[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:uo,charCode:function(e){return e.type===`keypress`?ha(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?ha(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),po=va(S({},Ea,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),mo=va(S({},ya,{submitter:0})),ho=va(S({},xa,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:uo})),go=va(S({},ya,{propertyName:0,elapsedTime:0,pseudoElement:0})),_o=va(S({},Ea,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),vo=va(S({},ya,{newState:0,oldState:0,source:0})),yo=[9,13,27,32],bo=ca&&`CompositionEvent`in window,xo=null;ca&&`documentMode`in document&&(xo=document.documentMode);var So=ca&&`TextEvent`in window&&!xo,Co=ca&&(!bo||xo&&8<xo&&11>=xo),wo=` `,To=!1;function Eo(e,t){switch(e){case`keyup`:return yo.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function es(e){return typeof(e=e.detail)==`object`&&`data`in e?e.data:null}var ts=!1;function ns(e,t){switch(e){case`compositionend`:return es(t);case`keypress`:return t.which===32?(To=!0,wo):null;case`textInput`:return(e=t.data)===wo&&To?null:e;default:return null}}function rs(e,t){if(ts)return e===`compositionend`||!bo&&Eo(e,t)?(e=ma(),pa=fa=da=null,ts=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return Co&&t.locale!==`ko`?null:t.data;default:return null}}var is={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function as(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!is[e.type]:t===`textarea`}function os(e,t,n,r){na?ra?ra.push(r):ra=[r]:na=r,t=h6(t,`onChange`),0<t.length&&(n=new ba(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var ss=null,cs=null;function ls(e){c6(e,0)}function us(e){if(li(gr(e)))return e}function ds(e,t){if(e===`change`)return t}var fs=!1;if(ca){var ps;if(ca){var ms=`oninput`in document;if(!ms){var hs=document.createElement(`div`);hs.setAttribute(`oninput`,`return;`),ms=typeof hs.oninput==`function`}ps=ms}else ps=!1;fs=ps&&(!document.documentMode||9<document.documentMode)}function gs(){ss&&(ss.detachEvent(`onpropertychange`,_s),cs=ss=null)}function _s(e){if(e.propertyName===`value`&&us(cs)){var t=[];os(t,cs,e,ta(e)),oa(ls,t)}}function vs(e,t,n){e===`focusin`?(gs(),ss=t,cs=n,ss.attachEvent(`onpropertychange`,_s)):e===`focusout`&&gs()}function ys(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return us(cs)}function bs(e,t){if(e===`click`)return us(t)}function xs(e,t){if(e===`input`||e===`change`)return us(t)}var Ss=typeof Object.is==`function`?Object.is:function(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t};function Cs(e,t){if(Ss(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!_t.call(t,i)||!Ss(e[i],t[i]))return!1}return!0}function ws(e){if((e||=typeof document<`u`?document:void 0)===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function Ts(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Es(e,t){var n=Ts(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=Ts(n)}}function ec(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?ec(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function tc(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=ws(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=ws(e.document)}return t}function nc(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var rc=ca&&`documentMode`in document&&11>=document.documentMode,ic=null,ac=null,oc=null,sc=!1;function cc(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;sc||ic==null||ic!==ws(r)||(r=ic,`selectionStart`in r&&nc(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),oc&&Cs(oc,r)||(oc=r,r=h6(ac,`onSelect`),0<r.length&&(t=new ba(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=ic)))}function lc(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var uc={animationend:lc(`Animation`,`AnimationEnd`),animationiteration:lc(`Animation`,`AnimationIteration`),animationstart:lc(`Animation`,`AnimationStart`),transitionrun:lc(`Transition`,`TransitionRun`),transitionstart:lc(`Transition`,`TransitionStart`),transitioncancel:lc(`Transition`,`TransitionCancel`),transitionend:lc(`Transition`,`TransitionEnd`)},dc={},fc={};ca&&(fc=document.createElement(`div`).style,`AnimationEvent`in window||(delete uc.animationend.animation,delete uc.animationiteration.animation,delete uc.animationstart.animation),`TransitionEvent`in window||delete uc.transitionend.transition);function pc(e){if(dc[e])return dc[e];if(!uc[e])return e;var t=uc[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in fc)return dc[e]=t[n];return e}var mc=pc(`animationend`),hc=pc(`animationiteration`),gc=pc(`animationstart`),_c=pc(`transitionrun`),vc=pc(`transitionstart`),yc=pc(`transitioncancel`),bc=pc(`transitionend`),xc=new Map,Sc=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);Sc.push(`scrollEnd`);function Cc(e,t){xc.set(e,t),Sr(t,[e])}var wc=0;function Tc(e,t){if(e.name!=null&&e.name!==`auto`)return e.name;if(t.autoName!==null)return t.autoName;e=_2.identifierPrefix;var n=wc++;return e=`_`+e+`t_`+n.toString(32)+`_`,t.autoName=e}function Ec(e){if(e==null||typeof e==`string`)return e;var t=null,n=T2;if(n!==null)for(var r=0;r<n.length;r++){var i=e[n[r]];if(i!=null){if(i===`none`)return`none`;t=t==null?i:t+(` `+i)}}return t??e.default}function el(e,t){return e=Ec(e),(t=Ec(t))==null?e===`auto`?null:e:t===`auto`?null:t}var tl=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},nl=[],rl=0,il=0;function al(){for(var e=rl,t=il=rl=0;t<e;){var n=nl[t];nl[t++]=null;var r=nl[t];nl[t++]=null;var i=nl[t];nl[t++]=null;var a=nl[t];if(nl[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&ll(n,i,a)}}function ol(e,t,n,r){nl[rl++]=e,nl[rl++]=t,nl[rl++]=n,nl[rl++]=r,il|=r,e.lanes|=r,(e=e.alternate)!==null&&(e.lanes|=r)}function sl(e,t,n,r){return ol(e,t,n,r),ul(e)}function cl(e,t){return ol(e,null,null,t),ul(e)}function ll(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,(r=a.alternate)!==null&&(r.childLanes|=n),a.tag===22&&((e=a.stateNode)===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-cn(n),e=a.hiddenUpdates,(r=e[i])===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function ul(e){if(50<E2)throw E2=0,e4=null,Error(s(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var dl={};function fl(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function pl(e,t,n,r){return new fl(e,t,n,r)}function ml(e){return!(!(e=e.prototype)||!e.isReactComponent)}function hl(e,t){var n=e.alternate;return n===null?(n=pl(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&0x47f00000,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function gl(e,t){e.flags&=0x47f00002;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function _l(e,t,n,r,i,a){var o=0;if(typeof(r=e)==`function`)ml(r)&&(o=1);else if(typeof r==`string`)o=r5(e,n,nt.current)?26:e===`html`||e===`head`||e===`body`?27:5;else e:switch(r){case he:return e=pl(31,n,t,i),e.elementType=he,e.lanes=a,e;case se:return vl(n.children,i,a,t);case C:o=8,i|=24;break;case ce:return e=pl(12,n,t,i|2),e.elementType=ce,e.lanes=a,e;case fe:return e=pl(13,n,t,i),e.elementType=fe,e.lanes=a,e;case pe:return e=pl(19,n,t,i),e.elementType=pe,e.lanes=a,e;case ge:case ve:return e=i|32,e=pl(30,n,t,e),e.elementType=ve,e.lanes=a,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r==`object`&&r)switch(r.$$typeof){case ue:o=10;break e;case le:o=9;break e;case de:o=11;break e;case w:o=14;break e;case me:o=16,r=null;break e}o=29,n=Error(s(130,e===null?`null`:typeof e,``)),r=null}return t=pl(o,n,t,i),t.elementType=e,t.type=r,t.lanes=a,t}function vl(e,t,n,r){return e=pl(7,e,r,t),e.lanes=n,e}function yl(e,t,n){return e=pl(6,e,null,t),e.lanes=n,e}function bl(e){var t=pl(18,null,null,0);return t.stateNode=e,t}function xl(e,t,n){return t=pl(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var Sl=new WeakMap;function Cl(e,t){if(typeof e==`object`&&e){var n=Sl.get(e);return n===void 0?(t={value:e,source:t,stack:gt(t)},Sl.set(e,t),t):n}return{value:e,source:t,stack:gt(t)}}var wl=[],Tl=0,El=null,eu=0,tu=[],nu=0,ru=null,iu=1,au=``;function ou(e,t){wl[Tl++]=eu,wl[Tl++]=El,El=e,eu=t}function su(e,t,n){tu[nu++]=iu,tu[nu++]=au,tu[nu++]=ru,ru=e;var r=iu;e=au;var i=32-cn(r)-1;r&=~(1<<i),n+=1;var a=32-cn(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,iu=1<<32-cn(t)+i|n<<i|r,au=a+e}else iu=1<<a|n<<i|r,au=e}function cu(e){e.return!==null&&(ou(e,1),su(e,1,0))}function lu(e){for(;e===El;)El=wl[--Tl],wl[Tl]=null,eu=wl[--Tl],wl[Tl]=null;for(;e===ru;)ru=tu[--nu],tu[nu]=null,au=tu[--nu],tu[nu]=null,iu=tu[--nu],tu[nu]=null}function uu(e,t){tu[nu++]=iu,tu[nu++]=au,tu[nu++]=ru,iu=t.id,au=t.overflow,ru=e}var du=null,A=null,j=!1,fu=null,pu=!1,mu=Error(s(519));function hu(e){throw xu(Cl(Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),mu}function gu(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[ir]=e,t[ar]=r,n){case`dialog`:Q(`cancel`,t),Q(`close`,t);break;case`iframe`:case`object`:case`embed`:Q(`load`,t);break;case`video`:case`audio`:for(n=0;n<o6.length;n++)Q(o6[n],t);break;case`source`:Q(`error`,t);break;case`img`:case`image`:case`link`:Q(`error`,t),Q(`load`,t);break;case`details`:Q(`toggle`,t);break;case`input`:Q(`invalid`,t),pi(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:Q(`invalid`,t);break;case`textarea`:Q(`invalid`,t),_i(t,r.value,r.defaultValue,r.children)}typeof(n=r.children)!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||x6(t.textContent,n)?(r.popover!=null&&(Q(`beforetoggle`,t),Q(`toggle`,t)),r.onScroll!=null&&Q(`scroll`,t),r.onScrollEnd!=null&&Q(`scrollend`,t),r.onClick!=null&&(t.onclick=Ei),t=!0):t=!1,t||hu(e,!0)}function _u(e){for(du=e.return;du;)switch(du.tag){case 5:case 31:case 13:pu=!1;return;case 27:case 3:pu=!0;return;default:du=du.return}}function vu(e){if(e!==du)return!1;if(!j)return _u(e),j=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||sb(e.type,e.memoizedProps)),n=!n),n&&A&&hu(e),_u(e),t===13){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));A=ix(e)}else if(t===31){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));A=ix(e)}else t===27?(t=A,hb(e.type)?(e=rx,rx=null,A=e):A=t):A=du?nx(e.stateNode.nextSibling):null;return!0}function yu(){A=du=null,j=!1}function bu(){var e=fu;return e!==null&&(u2===null?u2=e:u2.push.apply(u2,e),fu=null),e}function xu(e){fu===null?fu=[e]:fu.push(e)}var Su=tt(null),Cu=null,wu=null;function Tu(e,t,n){O(Su,t._currentValue),t._currentValue=n}function Eu(e){e._currentValue=Su.current,D(Su)}function ed(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function td(e,t,n,r){var i=e.child;for(i!==null&&(i.return=e);i!==null;){var a=i.dependencies;if(a!==null){var o=i.child;a=a.firstContext;e:for(;a!==null;){var c=a;a=i;for(var l=0;l<t.length;l++)if(c.context===t[l]){a.lanes|=n,(c=a.alternate)!==null&&(c.lanes|=n),ed(a.return,n,e),r||(o=null);break e}a=c.next}}else if(i.tag===18){if((o=i.return)===null)throw Error(s(341));o.lanes|=n,(a=o.alternate)!==null&&(a.lanes|=n),ed(o,n,e),o=null}else i.tag===13&&i.memoizedState!==null&&i.memoizedState.dehydrated===null?(i.lanes|=n,(o=i.alternate)!==null&&(o.lanes|=n),ed(i.return,n,e),o=i.child,o=o===null?null:o.sibling):o=i.child;if(o!==null)o.return=i;else for(o=i;o!==null;){if(o===e){o=null;break}if((i=o.sibling)!==null){i.return=o.return,o=i;break}o=o.return}i=o}}function nd(e,t,n,r){e=null;for(var i=t,a=!1;i!==null;){if(!a){if(i.flags&524288)a=!0;else if(i.flags&262144)break}if(i.tag===10){var o=i.alternate;if(o===null)throw Error(s(387));if((o=o.memoizedProps)!==null){var c=i.type;Ss(i.pendingProps.value,o.value)||(e===null?e=[c]:e.push(c))}}else if(i===at.current){if((o=i.alternate)===null)throw Error(s(387));o.memoizedState.memoizedState!==i.memoizedState.memoizedState&&(e===null?e=[_5]:e.push(_5))}i=i.return}return e!==null&&td(t,e,n,r),t.flags|=262144,e!==null}function rd(e){for(e=e.firstContext;e!==null;){if(!Ss(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function id(e){Cu=e,wu=null,(e=e.dependencies)!==null&&(e.firstContext=null)}function ad(e){return sd(Cu,e)}function od(e,t){return Cu===null&&id(e),sd(e,t)}function sd(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},wu===null){if(e===null)throw Error(s(308));wu=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else wu=wu.next=t;return n}var cd=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},ld=t.unstable_scheduleCallback,ud=t.unstable_NormalPriority,M={$$typeof:ue,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function dd(){return{controller:new cd,data:new Map,refCount:0}}function fd(e){e.refCount--,e.refCount===0&&ld(ud,function(){e.controller.abort()})}function pd(e,t){if(e.pendingLanes&4194048){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var r=t[e];n.indexOf(r)===-1&&n.push(r)}}}var md=null,hd=null,gd=0,_d=0,vd=null;function yd(e,t){if(hd===null){var n=hd=[];gd=0,_d=t6(),vd={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return gd++,t.then(bd,bd),t}function bd(){if(--gd===0&&(md=null,hd!==null)){vd!==null&&(vd.status=`fulfilled`);var e=hd;hd=null,_d=0,vd=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function xd(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var Sd=T.S;T.S=function(e,t){if(p2=St(),typeof t==`object`&&t&&typeof t.then==`function`&&yd(e,t),md!==null)for(var n=h3;n!==null;)pd(n,md),n=n.next;if((n=e.types)!==null){for(var r=h3;r!==null;)pd(r,n),r=r.next;if(_d!==0){(r=md)===null&&(r=md=[]);for(var i=0;i<n.length;i++){var a=n[i];r.indexOf(a)===-1&&r.push(a)}}}Sd!==null&&Sd(e,t)};var Cd=tt(null);function wd(){var e=Cd.current;return e===null?G.pooledCache:e}function Td(e,t){t===null?O(Cd,Cd.current):O(Cd,t.pool)}function Ed(){var e=wd();return e===null?null:{parent:M._currentValue,pool:e}}var ef=Error(s(460)),tf=Error(s(474)),nf=Error(s(542)),rf={then:function(){}};function af(e){return(e=e.status)===`fulfilled`||e===`rejected`}function of(e,t,n){switch((n=e[n])===void 0?e.push(t):n!==t&&(t.then(Ei,Ei),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,uf(e),e===void 0&&!(`reason`in t)?Error(s(600)):e;default:if(typeof t.status==`string`)t.then(Ei,Ei);else{if((e=G)!==null&&100<e.shellSuspendCounter)throw Error(s(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,uf(e),e}throw cf=t,ef}}function sf(e){try{return(0,e._init)(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(cf=e,ef):e}}var cf=null;function lf(){if(cf===null)throw Error(s(459));var e=cf;return cf=null,e}function uf(e){if(e===ef||e===nf)throw Error(s(483))}var df=null,ff=0;function pf(e){var t=ff;return ff+=1,df===null&&(df=[]),of(df,e,t)}function mf(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function hf(e,t){throw t.$$typeof===ie?Error(s(525)):(e=Object.prototype.toString.call(t),Error(s(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function gf(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function i(e,t){return e=hl(e,t),e.index=0,e.sibling=null,e}function a(t,n,r){return t.index=r,e?(r=t.alternate)===null?(t.flags|=0x8000002,n):(r=r.index)<n?(t.flags|=2,n):r:(t.flags|=1048576,n)}function o(t){return e&&t.alternate===null&&(t.flags|=0x8000002),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=yl(n,e.mode,r),t.return=e,t):(t=i(t,n),t.return=e,t)}function l(e,t,n,r){var a=n.type;return a===se?(e=d(e,t,n.props.children,r,n.key),mf(e,n),e):t!==null&&(t.elementType===a||typeof a==`object`&&a&&a.$$typeof===me&&sf(a)===t.type)?(t=i(t,n.props),mf(t,n),t.return=e,t):(t=_l(n.type,n.key,n.props,null,e.mode,r),mf(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=xl(n,e.mode,r),t.return=e,t):(t=i(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,a){return t===null||t.tag!==7?(t=vl(n,e.mode,r,a),t.return=e,t):(t=i(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=yl(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case ae:return n=_l(t.type,t.key,t.props,null,e.mode,n),mf(n,t),n.return=e,n;case oe:return t=xl(t,e.mode,n),t.return=e,t;case me:return t=sf(t),f(e,t,n)}if(we(t)||xe(t))return t=vl(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,pf(t),n);if(t.$$typeof===ue)return f(e,od(e,t),n);hf(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case ae:return n.key===i?l(e,t,n,r):null;case oe:return n.key===i?u(e,t,n,r):null;case me:return n=sf(n),p(e,t,n,r)}if(we(n)||xe(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,pf(n),r);if(n.$$typeof===ue)return p(e,t,od(e,n),r);hf(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case ae:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case oe:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case me:return r=sf(r),m(e,t,n,r,i)}if(we(r)||xe(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,pf(r),i);if(r.$$typeof===ue)return m(e,t,n,od(t,r),i);hf(t,r)}return null}function h(i,o,s,c){for(var l=null,u=null,d=o,h=o=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),o=a(_,o,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),j&&ou(i,h),l;if(d===null){for(;h<s.length;h++)(d=f(i,s[h],c))!==null&&(o=a(d,o,h),u===null?l=d:u.sibling=d,u=d);return j&&ou(i,h),l}for(d=r(d);h<s.length;h++)(g=m(d,i,h,s[h],c))!==null&&(e&&(_=g.alternate)!==null&&d.delete(_.key===null?h:_.key),o=a(g,o,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),j&&ou(i,h),l}function g(i,o,c,l){if(c==null)throw Error(s(151));for(var u=null,d=null,h=o,g=o=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(i,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(i,h),o=a(y,o,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(i,h),j&&ou(i,g),u;if(h===null){for(;!v.done;g++,v=c.next())(v=f(i,v.value,l))!==null&&(o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return j&&ou(i,g),u}for(h=r(h);!v.done;g++,v=c.next())(v=m(h,i,g,v.value,l))!==null&&(e&&(_=v.alternate)!==null&&h.delete(_.key===null?g:_.key),o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(i,e)}),j&&ou(i,g),u}function _(e,r,a,c){if(typeof a==`object`&&a&&a.type===se&&a.key===null&&a.props.ref===void 0&&(a=a.props.children),typeof a==`object`&&a){switch(a.$$typeof){case ae:e:{for(var l=a.key;r!==null;){if(r.key===l){if((l=a.type)===se){if(r.tag===7){n(e,r.sibling),c=i(r,a.props.children),mf(c,a),c.return=e,e=c;break e}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===me&&sf(l)===r.type){n(e,r.sibling),c=i(r,a.props),mf(c,a),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}a.type===se?(c=vl(a.props.children,e.mode,c,a.key),mf(c,a),c.return=e,e=c):(c=_l(a.type,a.key,a.props,null,e.mode,c),mf(c,a),c.return=e,e=c)}return o(e);case oe:e:{for(l=a.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===a.containerInfo&&r.stateNode.implementation===a.implementation){n(e,r.sibling),c=i(r,a.children||[]),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}c=xl(a,e.mode,c),c.return=e,e=c}return o(e);case me:return a=sf(a),_(e,r,a,c)}if(we(a))return h(e,r,a,c);if(xe(a)){if(typeof(l=xe(a))!=`function`)throw Error(s(150));return a=l.call(a),g(e,r,a,c)}if(typeof a.then==`function`)return _(e,r,pf(a),c);if(a.$$typeof===ue)return _(e,r,od(e,a),c);hf(e,a)}return typeof a==`string`&&a!==``||typeof a==`number`||typeof a==`bigint`?(a=``+a,r!==null&&r.tag===6?(n(e,r.sibling),c=i(r,a),c.return=e,e=c):(n(e,r),c=yl(a,e.mode,c),c.return=e,e=c),o(e)):n(e,r)}return function(e,t,n,r){try{ff=0;var i=_(e,t,n,r);return df=null,i}catch(t){if(t===ef||t===nf)throw t;var a=pl(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var _f=gf(!0),vf=gf(!1),yf=!1;function bf(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function xf(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function Sf(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function Cf(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,W&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=ul(e),ll(e,null,n),t}return ol(e,r,t,n),ul(e)}function wf(e,t,n){if((t=t.updateQueue)!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,wn(e,n)}}function Tf(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if((n=n.firstBaseUpdate)!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else(e=n.lastBaseUpdate)===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var Ef=!1;function ep(){if(Ef){var e=vd;if(e!==null)throw e}}function tp(e,t,n,r){Ef=!1;var i=e.updateQueue;yf=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,(s=u.lastBaseUpdate)!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,p=f!==s.lane;if(p?(q&f)===f:(r&f)===f){f!==0&&f===_d&&(Ef=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var m=e,h=s;f=t;var g=n;switch(h.tag){case 1:if(typeof(m=h.payload)==`function`){d=m.call(g,d,f);break e}d=m;break e;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,(f=typeof m==`function`?m.call(g,d,f):m)==null)break e;d=S({},d,f);break e;case 2:yf=!0}}(f=s.callback)!==null&&(e.flags|=64,p&&(e.flags|=8192),(p=i.callbacks)===null?i.callbacks=[f]:p.push(f))}else p={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if((s=s.next)===null){if((s=i.shared.pending)===null)break;p=s,s=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),i2|=o,e.lanes=o,e.memoizedState=d}}function np(e,t){if(typeof e!=`function`)throw Error(s(191,e));e.call(t)}function rp(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)np(n[e],t)}var ip=tt(null),ap=tt(0);function op(e,t){e=r2,O(ap,e),O(ip,t),r2=e|t.baseLanes}function sp(){O(ap,r2),O(ip,ip.current)}function cp(){r2=ap.current,D(ip),D(ap)}var lp=tt(null),up=null;function dp(e){var t=e.alternate;O(gp,gp.current&1),O(lp,e),up===null&&(t===null||ip.current!==null||t.memoizedState!==null)&&(up=e)}function fp(e){O(gp,gp.current),O(lp,e),up===null&&(up=e)}function pp(e){e.tag===22?(O(gp,gp.current),O(lp,e),up===null&&(up=e)):mp()}function mp(){O(gp,gp.current),O(lp,lp.current)}function hp(e){D(lp),up===e&&(up=null),D(gp)}var gp=tt(0);function _p(e,t){O(lp,lp.current),O(gp,t)}function vp(e){D(gp),D(lp),up===e&&(up=null)}function yp(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&((n=n.dehydrated)===null||E8(n)||ex(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==`independent`){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var bp=0,N=null,P=null,F=null,xp=!1,Sp=!1,Cp=!1,wp=0,Tp=0,Ep=null,em=0;function I(){throw Error(s(321))}function tm(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!Ss(e[n],t[n]))return!1;return!0}function nm(e,t,n,r,i,a){return bp=a,N=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,T.H=e===null||e.memoizedState===null?vg:yg,Cp=!1,a=n(r,i),Cp=!1,Sp&&(a=im(t,n,r,i)),rm(e),a}function rm(e){T.H=_g;var t=P!==null&&P.next!==null;if(bp=0,F=P=N=null,xp=!1,Tp=0,Ep=null,t)throw Error(s(300));e===null||R||(e=e.dependencies)!==null&&rd(e)&&(R=!0)}function im(e,t,n,r){N=e;var i=0;do{if(Sp&&(Ep=null),Tp=0,Sp=!1,25<=i)throw Error(s(301));if(i+=1,F=P=null,e.updateQueue!=null){var a=e.updateQueue;a.lastEffect=null,a.events=null,a.stores=null,a.memoCache!=null&&(a.memoCache.index=0)}T.H=bg,a=t(n,r)}while(Sp);return a}function am(){var e=T.H,t=e.useState()[0];return t=typeof t.then==`function`?dm(t):t,e=e.useState()[0],(P===null?null:P.memoizedState)!==e&&(N.flags|=1024),t}function om(){var e=wp!==0;return wp=0,e}function sm(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function cm(e){if(xp){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}xp=!1}bp=0,F=P=N=null,Sp=!1,Tp=wp=0,Ep=null}function lm(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return F===null?N.memoizedState=F=e:F=F.next=e,F}function L(){if(P===null){var e=N.alternate;e=e===null?null:e.memoizedState}else e=P.next;var t=F===null?N.memoizedState:F.next;if(t!==null)F=t,P=e;else{if(e===null)throw N.alternate===null?Error(s(467)):Error(s(310));P=e,e={memoizedState:P.memoizedState,baseState:P.baseState,baseQueue:P.baseQueue,queue:P.queue,next:null},F===null?N.memoizedState=F=e:F=F.next=e}return F}function um(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function dm(e){var t=Tp;return Tp+=1,Ep===null&&(Ep=[]),e=of(Ep,e,t),t=N,(F===null?t.memoizedState:F.next)===null&&(t=t.alternate,T.H=t===null||t.memoizedState===null?vg:yg),e}function fm(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return dm(e);if(e.$$typeof===ye)return;if(e.$$typeof===ue)return ad(e)}throw Error(s(438,String(e)))}function pm(e){var t=null,n=N.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=N.alternate;r!==null&&(r=r.updateQueue)!==null&&(r=r.memoCache)!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})}if(t??={data:[],index:0},n===null&&(n=um(),N.updateQueue=n),n.memoCache=t,(n=t.data[t.index])===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=_e;return t.index++,n}function mm(e,t){return typeof t==`function`?t(e):t}function hm(e){return gm(L(),P,e)}function gm(e,t,n){var r=e.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=n;var i=e.baseQueue,a=r.pending;if(a!==null){if(i!==null){var o=i.next;i.next=a.next,a.next=o}t.baseQueue=i=a,r.pending=null}if(a=e.baseState,i===null)e.memoizedState=a;else{t=i.next;var c=o=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(bp&f)===f:(q&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===_d&&(d=!0);else if((bp&p)===p){u=u.next,p===_d&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,o=a):l=l.next=f,N.lanes|=p,i2|=p;f=u.action,Cp&&n(a,f),a=u.hasEagerState?u.eagerState:n(a,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,o=a):l=l.next=p,N.lanes|=f,i2|=f;u=u.next}while(u!==null&&u!==t);if(l===null?o=a:l.next=c,!Ss(a,e.memoizedState)&&(R=!0,d&&(n=vd)!==null))throw n;e.memoizedState=a,e.baseState=o,e.baseQueue=l,r.lastRenderedState=a}return i===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function _m(e){var t=L(),n=t.queue;if(n===null)throw Error(s(311));n.lastRenderedReducer=e;var r=n.dispatch,i=n.pending,a=t.memoizedState;if(i!==null){n.pending=null;var o=i=i.next;do a=e(a,o.action),o=o.next;while(o!==i);Ss(a,t.memoizedState)||(R=!0),t.memoizedState=a,t.baseQueue===null&&(t.baseState=a),n.lastRenderedState=a}return[a,r]}function vm(e,t,n){var r=N,i=L(),a=j;if(a){if(n===void 0)throw Error(s(407));n=n()}else n=t();var o=!Ss((P||i).memoizedState,n);if(o&&(i.memoizedState=n,R=!0),i=i.queue,gh(xm.bind(null,r,i,e),[e]),e=i.getSnapshot!==t||o||F!==null&&!!(F.memoizedState.tag&1),dh(e?9:8,{destroy:void 0},bm.bind(null,r,i,n,t),null),e){if(r.flags|=2048,G===null)throw Error(s(349));a||bp&127||ym(r,t,n)}return n}function ym(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},(t=N.updateQueue)===null?(t=um(),N.updateQueue=t,t.stores=[e]):(n=t.stores)===null?t.stores=[e]:n.push(e)}function bm(e,t,n,r){t.value=n,t.getSnapshot=r,Sm(t)&&Cm(e)}function xm(e,t,n){return n(function(){Sm(t)&&Cm(e)})}function Sm(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!Ss(e,n)}catch{return!0}}function Cm(e){var t=cl(e,2);t!==null&&i4(t,e,2)}function wm(e){var t=lm();if(typeof e==`function`){var n=e;if(e=n(),Cp){sn(!0);try{n()}finally{sn(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:mm,lastRenderedState:e},t}function Tm(e,t,n,r){return e.baseState=n,gm(e,P,typeof r==`function`?r:mm)}function Em(e,t,n,r,i){if(mg(e))throw Error(s(485));if((e=t.action)!==null){var a={payload:i,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){a.listeners.push(e)}};T.T===null?a.isTransition=!1:n(!0),r(a),(n=t.pending)===null?(a.next=t.pending=a,eh(t,a)):(a.next=n.next,t.pending=n.next=a)}}function eh(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=T.T,o={};o.types=a===null?null:a.types,T.T=o;try{var s=n(i,r),c=T.S;c!==null&&c(o,s),th(e,t,s)}catch(n){rh(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),T.T=a}}else try{a=n(i,r),th(e,t,a)}catch(n){rh(e,t,n)}}function th(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){nh(e,t,n)},function(n){return rh(e,t,n)}):nh(e,t,n)}function nh(e,t,n){t.status=`fulfilled`,t.value=n,ih(t),e.state=n,(t=e.pending)!==null&&((n=t.next)===t?e.pending=null:(n=n.next,t.next=n,eh(e,n)))}function rh(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,ih(t),t=t.next;while(t!==r)}e.action=null}function ih(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function ah(e,t){return t}function oh(e,t){if(j){var n=G.formState;if(n!==null){e:{var r=N;if(j){if(A){t:{for(var i=A,a=pu;i.nodeType!==8;)if(!a||(i=nx(i.nextSibling))===null){i=null;break t}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){A=nx(i.nextSibling),r=i.data===`F!`;break e}}hu(r)}r=!1}r&&(t=n[0])}}return n=lm(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ah,lastRenderedState:t},n.queue=r,n=dg.bind(null,N,r),r.dispatch=n,r=wm(!1),a=pg.bind(null,N,!1,r.queue),r=lm(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=Em.bind(null,N,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function sh(e){return ch(L(),P,e)}function ch(e,t,n){if(t=gm(e,t,ah)[0],e=hm(mm)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=dm(t)}catch(e){throw e===ef?nf:e}else r=t;t=L();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(N.flags|=2048,dh(9,{destroy:void 0},lh.bind(null,i,n),null)),[r,a,e]}function lh(e,t){e.action=t}function uh(e){var t=L(),n=P;if(n!==null)return ch(t,n,e);L(),t=t.memoizedState,n=L();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function dh(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},(t=N.updateQueue)===null&&(t=um(),N.updateQueue=t),(n=t.lastEffect)===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function fh(){return L().memoizedState}function ph(e,t,n,r){var i=lm();N.flags|=e,i.memoizedState=dh(1|t,{destroy:void 0},n,r===void 0?null:r)}function mh(e,t,n,r){var i=L();r=r===void 0?null:r;var a=i.memoizedState.inst;P!==null&&r!==null&&tm(r,P.memoizedState.deps)?i.memoizedState=dh(t,a,n,r):(N.flags|=e,i.memoizedState=dh(1|t,a,n,r))}function hh(e,t){ph(8390656,8,e,t)}function gh(e,t){mh(2048,8,e,t)}function _h(e){N.flags|=4;var t=N.updateQueue;if(t===null)t=um(),N.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function vh(e){var t=L().memoizedState;return _h({ref:t,nextImpl:e}),function(){if(W&2)throw Error(s(440));return t.impl.apply(void 0,arguments)}}function yh(e,t){return mh(4,2,e,t)}function bh(e,t){return mh(4,4,e,t)}function xh(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Sh(e,t,n){n=n==null?null:n.concat([e]),mh(4,4,xh.bind(null,t,e),n)}function Ch(){}function wh(e,t){var n=L();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&tm(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function Th(e,t){var n=L();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&tm(t,r[1]))return r[0];if(r=e(),Cp){sn(!0);try{e()}finally{sn(!1)}}return n.memoizedState=[r,t],r}function Eh(e,t,n){return n===void 0||bp&0x40000000&&!(q&261930)?e.memoizedState=t:(e.memoizedState=n,e=n4(),N.lanes|=e,i2|=e,n)}function eg(e,t,n,r){return Ss(n,t)?n:ip.current===null?!(bp&106)||bp&0x40000000&&!(q&261930)?(R=!0,e.memoizedState=n):(e=n4(),N.lanes|=e,i2|=e,t):(e=Eh(e,n,r),Ss(e,t)||(R=!0),e)}function tg(e,t,n,r,i){var a=E.p;E.p=a!==0&&8>a?a:8;var o=T.T,s={};s.types=o===null?null:o.types,T.T=s,pg(e,!1,t,n);try{var c=i(),l=T.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?fg(e,t,xd(c,r),t4(e)):fg(e,t,r,t4(e))}catch(n){fg(e,t,{then:function(){},status:`rejected`,reason:n},t4())}finally{E.p=a,o!==null&&s.types!==null&&(o.types=s.types),T.T=o}}function ng(){}function rg(e,t,n,r){if(e.tag!==5)throw Error(s(476));tg(e,ig(e).queue,t,Te,n===null?ng:function(){return ag(e),n(r)})}function ig(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:Te,baseState:Te,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:mm,lastRenderedState:Te},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:mm,lastRenderedState:n},next:null},e.memoizedState=t,(e=e.alternate)!==null&&(e.memoizedState=t),t}function ag(e){var t=ig(e);t.next===null&&(t=e.alternate.memoizedState),fg(e,t.next.queue,{},t4())}function og(){return ad(_5)}function sg(){return L().memoizedState}function cg(){return L().memoizedState}function lg(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=t4();e=Sf(n);var r=Cf(t,e,n);r!==null&&(i4(r,t,n),wf(r,t,n)),t={cache:dd()},e.payload=t;return}t=t.return}}function ug(e,t,n){var r=t4();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},mg(e)?hg(t,n):(n=sl(e,t,n,r))!==null&&(i4(n,e,r),gg(n,t,r))}function dg(e,t,n){fg(e,t,n,t4())}function fg(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(mg(e))hg(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer)!==null)try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,Ss(s,o))return ol(e,t,i,0),G===null&&al(),!1}catch{}if((n=sl(e,t,i,r))!==null)return i4(n,e,r),gg(n,t,r),!0}return!1}function pg(e,t,n,r){if(r={lane:2,revertLane:t6(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},mg(e)){if(t)throw Error(s(479))}else(t=sl(e,n,r,2))!==null&&i4(t,e,2)}function mg(e){var t=e.alternate;return e===N||t!==null&&t===N}function hg(e,t){Sp=xp=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function gg(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,wn(e,n)}}var _g={readContext:ad,use:fm,useCallback:I,useContext:I,useEffect:I,useImperativeHandle:I,useLayoutEffect:I,useInsertionEffect:I,useMemo:I,useReducer:I,useRef:I,useState:I,useDebugValue:I,useDeferredValue:I,useTransition:I,useSyncExternalStore:I,useId:I,useHostTransitionStatus:I,useFormState:I,useActionState:I,useOptimistic:I,useMemoCache:I,useCacheRefresh:I,useEffectEvent:I},vg={readContext:ad,use:fm,useCallback:function(e,t){return lm().memoizedState=[e,t===void 0?null:t],e},useContext:ad,useEffect:hh,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),ph(4194308,4,xh.bind(null,t,e),n)},useLayoutEffect:function(e,t){return ph(4194308,4,e,t)},useInsertionEffect:function(e,t){ph(4,2,e,t)},useMemo:function(e,t){var n=lm();t=t===void 0?null:t;var r=e();if(Cp){sn(!0);try{e()}finally{sn(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=lm();if(n!==void 0){var i=n(t);if(Cp){sn(!0);try{n(t)}finally{sn(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=ug.bind(null,N,e),[r.memoizedState,e]},useRef:function(e){var t=lm();return e={current:e},t.memoizedState=e},useState:function(e){e=wm(e);var t=e.queue,n=dg.bind(null,N,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:Ch,useDeferredValue:function(e,t){return Eh(lm(),e,t)},useTransition:function(){var e=wm(!1);return e=tg.bind(null,N,e.queue,!0,!1),lm().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=N,i=lm();if(j){if(n===void 0)throw Error(s(407));n=n()}else{if(n=t(),G===null)throw Error(s(349));q&127||ym(r,t,n)}i.memoizedState=n;var a={value:n,getSnapshot:t};return i.queue=a,hh(xm.bind(null,r,a,e),[e]),r.flags|=2048,dh(9,{destroy:void 0},bm.bind(null,r,a,n,t),null),n},useId:function(){var e=lm(),t=G.identifierPrefix;if(j){var n=au,r=iu;n=(r&~(1<<32-cn(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=wp++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=em++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:og,useFormState:oh,useActionState:oh,useOptimistic:function(e){var t=lm();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=pg.bind(null,N,!0,n),n.dispatch=t,[e,t]},useMemoCache:pm,useCacheRefresh:function(){return lm().memoizedState=lg.bind(null,N)},useEffectEvent:function(e){var t=lm(),n={impl:e};return t.memoizedState=n,function(){if(W&2)throw Error(s(440));return n.impl.apply(void 0,arguments)}}},yg={readContext:ad,use:fm,useCallback:wh,useContext:ad,useEffect:gh,useImperativeHandle:Sh,useInsertionEffect:yh,useLayoutEffect:bh,useMemo:Th,useReducer:hm,useRef:fh,useState:function(){return hm(mm)},useDebugValue:Ch,useDeferredValue:function(e,t){return eg(L(),P.memoizedState,e,t)},useTransition:function(){var e=hm(mm)[0],t=L().memoizedState;return[typeof e==`boolean`?e:dm(e),t]},useSyncExternalStore:vm,useId:sg,useHostTransitionStatus:og,useFormState:sh,useActionState:sh,useOptimistic:function(e,t){return Tm(L(),P,e,t)},useMemoCache:pm,useCacheRefresh:cg,useEffectEvent:vh},bg={readContext:ad,use:fm,useCallback:wh,useContext:ad,useEffect:gh,useImperativeHandle:Sh,useInsertionEffect:yh,useLayoutEffect:bh,useMemo:Th,useReducer:_m,useRef:fh,useState:function(){return _m(mm)},useDebugValue:Ch,useDeferredValue:function(e,t){var n=L();return P===null?Eh(n,e,t):eg(n,P.memoizedState,e,t)},useTransition:function(){var e=_m(mm)[0],t=L().memoizedState;return[typeof e==`boolean`?e:dm(e),t]},useSyncExternalStore:vm,useId:sg,useHostTransitionStatus:og,useFormState:uh,useActionState:uh,useOptimistic:function(e,t){var n=L();return P===null?(n.baseState=e,[e,n.queue.dispatch]):Tm(n,P,e,t)},useMemoCache:pm,useCacheRefresh:cg,useEffectEvent:vh};function xg(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:S({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var Sg={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=t4(),i=Sf(r);i.payload=t,n!=null&&(i.callback=n),(t=Cf(e,i,r))!==null&&(i4(t,e,r),wf(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=t4(),i=Sf(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),(t=Cf(e,i,r))!==null&&(i4(t,e,r),wf(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=t4(),r=Sf(n);r.tag=2,t!=null&&(r.callback=t),(t=Cf(e,r,n))!==null&&(i4(t,e,n),wf(t,e,n))}};function Cg(e,t,n,r,i,a,o){return typeof(e=e.stateNode).shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!Cs(n,r)||!Cs(i,a):!0}function wg(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&Sg.enqueueReplaceState(t,t.state,null)}function Tg(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=S({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function Eg(e){tl(e)}function e_(e){console.error(e)}function t_(e){tl(e)}function n_(e,t){try{(0,e.onUncaughtError)(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function r_(e,t,n){try{(0,e.onCaughtError)(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function i_(e,t,n){return n=Sf(n),n.tag=3,n.payload={element:null},n.callback=function(){n_(e,t)},n}function a_(e){return e=Sf(e),e.tag=3,e}function o_(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){r_(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){r_(t,n,r),typeof i!=`function`&&(g2===null?g2=new Set([this]):g2.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function s_(e,t,n,r,i){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if((t=n.alternate)!==null&&nd(t,n,i,!0),(n=lp.current)!==null){switch(n.tag){case 31:case 13:case 19:return up===null?g4():n.alternate===null&&Y===0&&(Y=3),n.flags&=-257,n.flags|=65536,n.lanes=i,r===rf?n.flags|=16384:((t=n.updateQueue)===null?n.updateQueue=new Set([r]):t.add(r),u3(e,r,i)),!1;case 22:return n.flags|=65536,r===rf?n.flags|=16384:((t=n.updateQueue)===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue)===null?t.retryQueue=new Set([r]):n.add(r),u3(e,r,i)),!1}throw Error(s(435,n.tag))}return u3(e,r,i),g4(),!1}if(j)return(t=lp.current)===null?(r!==mu&&(t=Error(s(423),{cause:r}),xu(Cl(t,n))),e=e.current.alternate,e.flags|=65536,i&=-i,e.lanes|=i,r=Cl(r,n),i=i_(e.stateNode,r,i),Tf(e,i),Y!==4&&(Y=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=i,r!==mu&&(e=Error(s(422),{cause:r}),xu(Cl(e,n)))),!1;var a=Error(s(520),{cause:r});if(a=Cl(a,n),l2===null?l2=[a]:l2.push(a),Y!==4&&(Y=2),t===null)return!0;r=Cl(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=i&-i,n.lanes|=e,e=i_(n.stateNode,r,e),Tf(n,e),!1;case 1:if(t=n.type,a=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||a!==null&&typeof a.componentDidCatch==`function`&&(g2===null||!g2.has(a))))return n.flags|=65536,i&=-i,n.lanes|=i,i=a_(i),o_(i,e,n,r),Tf(n,i),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var c_=Error(s(461)),R=!1;function l_(e,t,n,r){t.child=e===null?vf(t,null,n,r):_f(t,e.child,n,r)}function u_(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return id(t),r=nm(e,t,n,o,a,i),s=om(),e!==null&&!R?(sm(e,t,i),d1(e,t,i)):(j&&s&&cu(t),t.flags|=1,l_(e,t,r,i),t.child)}function d_(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!ml(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,f_(e,t,a,r,i)):(e=_l(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!f1(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?Cs:n,n(o,r)&&e.ref===t.ref)return d1(e,t,i)}return t.flags|=1,e=hl(a,r),e.ref=t.ref,e.return=t,t.child=e}function f_(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(Cs(a,r)&&e.ref===t.ref){if(R=!1,t.pendingProps=r=a,f1(e,i))e.flags&131072&&(R=!0);else return t.lanes=e.lanes,d1(e,t,i)}}return b_(e,t,n,r,i)}function p_(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return h_(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&Td(t,a===null?null:a.cachePool),a===null?sp():op(t,a),pp(t);else return r=t.lanes=536870912,h_(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&Td(t,null),sp(),mp()):(Td(t,a.cachePool),op(t,a),mp(),t.memoizedState=null);return l_(e,t,i,n),t.child}function m_(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function h_(e,t,n,r,i){var a=wd();return a=a===null?null:{parent:M._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&Td(t,null),sp(),pp(t),e!==null&&nd(e,t,r,!0),t.childLanes=i,null}function g_(e,t){return t=n1({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function __(e,t,n){return _f(t,e.child,null,n),e=g_(t,t.pendingProps),e.flags|=2,hp(t),t.memoizedState=null,e}function v_(e,t,n){var r=t.pendingProps,i=!!(t.flags&128);if(t.flags&=-129,e===null){if(j){if(r.mode===`hidden`)return e=g_(t,r),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},m_(null,e);if(fp(t),(e=A)?(e=T8(e,pu),(e=e!==null&&e.data===`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:ru===null?null:{id:iu,overflow:au},retryLane:536870912,hydrationErrors:null},n=bl(e),n.return=t,t.child=n,du=t,A=null)):e=null,e===null)throw hu(t);return t.lanes=536870912,null}return g_(t,r)}var a=e.memoizedState;if(a!==null){var o=a.dehydrated;if(fp(t),i){if(t.flags&256)t.flags&=-257,t=__(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(s(558))}else if(R||nd(e,t,n,!1),i=(n&e.childLanes)!==0,R||i){if(ip.current===null){if((r=G)!==null&&(o=Tn(r,n))!==0&&o!==a.retryLane)throw a.retryLane=o,cl(e,o),i4(r,e,o),c_;g4()}t=__(e,t,n)}else e=a.treeContext,A=nx(o.nextSibling),du=t,j=!0,fu=null,pu=!1,e!==null&&uu(t,e),t=g_(t,r),t.flags|=0x8001000;return t}return e=hl(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function y_(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(s(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function b_(e,t,n,r,i){return id(t),n=nm(e,t,n,r,void 0,i),r=om(),e!==null&&!R?(sm(e,t,i),d1(e,t,i)):(j&&r&&cu(t),t.flags|=1,l_(e,t,n,i),t.child)}function x_(e,t,n,r,i,a){return id(t),t.updateQueue=null,n=im(t,r,n,i),rm(e),r=om(),e!==null&&!R?(sm(e,t,a),d1(e,t,a)):(j&&r&&cu(t),t.flags|=1,l_(e,t,n,a),t.child)}function S_(e,t,n,r,i){if(id(t),t.stateNode===null){var a=dl,o=n.contextType;typeof o==`object`&&o&&(a=ad(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=Sg,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},bf(t),o=n.contextType,a.context=typeof o==`object`&&o?ad(o):dl,a.state=t.memoizedState,typeof(o=n.getDerivedStateFromProps)==`function`&&(xg(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&Sg.enqueueReplaceState(a,a.state,null),tp(t,r,a,i),ep(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=Tg(n,s);a.props=c;var l=a.context,u=n.contextType;o=dl,typeof u==`object`&&u&&(o=ad(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&wg(t,a,r,o),yf=!1;var f=t.memoizedState;a.state=f,tp(t,r,a,i),ep(),l=t.memoizedState,s||f!==l||yf?(typeof d==`function`&&(xg(t,n,d,r),l=t.memoizedState),(c=yf||Cg(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,xf(e,t),o=t.memoizedProps,u=Tg(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=dl,typeof l==`object`&&l&&(c=ad(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&wg(t,a,r,c),yf=!1,f=t.memoizedState,a.state=f,tp(t,r,a,i),ep();var p=t.memoizedState;o!==d||f!==p||yf||e!==null&&e.dependencies!==null&&rd(e.dependencies)?(typeof s==`function`&&(xg(t,n,s,r),p=t.memoizedState),(u=yf||Cg(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&rd(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,y_(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=_f(t,e.child,null,i),t.child=_f(t,null,n,i)):l_(e,t,n,i),t.memoizedState=a.state,e=t.child):e=d1(e,t,i),e}function C_(e,t,n,r){return yu(),t.flags|=256,l_(e,t,n,r),t.child}var w_={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function T_(e){return{baseLanes:e,cachePool:Ed()}}function E_(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=s2),e}function e1(e,t,n){var r=t.pendingProps,i=!1,a=!!(t.flags&128),o;if((o=a)||(o=e!==null&&e.memoizedState===null?!1:!!(gp.current&2)),o&&(i=!0,t.flags&=-129),o=!!(t.flags&32),t.flags&=-33,e===null){if(j){if(i?dp(t):mp(),(e=A)?(e=T8(e,pu),(e=e!==null&&e.data!==`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:ru===null?null:{id:iu,overflow:au},retryLane:536870912,hydrationErrors:null},n=bl(e),n.return=t,t.child=n,du=t,A=null)):e=null,e===null)throw hu(t);return t.lanes=ex(e)?32:536870912,null}return a=r.children,r=r.fallback,i?(mp(),i=t.mode,a=n1({mode:`hidden`,children:a},i),r=vl(r,i,n,null),a.return=t,r.return=t,a.sibling=r,t.child=a,r=t.child,r.memoizedState=T_(n),r.childLanes=E_(e,o,n),t.memoizedState=w_,m_(null,r)):(dp(t),t1(t,a))}var s=e.memoizedState;if(s!==null){var c=s.dehydrated;if(c!==null)return i1(e,t,a,o,r,c,s,n)}return i?(mp(),i=r.fallback,a=t.mode,s=e.child,c=s.sibling,r=hl(s,{mode:`hidden`,children:r.children}),r.subtreeFlags=s.subtreeFlags&0x47f00000,c===null?(i=vl(i,a,n,null),i.flags|=2):i=hl(c,i),i.return=t,r.return=t,r.sibling=i,t.child=r,m_(null,r),r=t.child,(i=e.child.memoizedState)===null?i=T_(n):((a=i.cachePool)===null?a=Ed():(s=M._currentValue,a=a.parent===s?a:{parent:s,pool:s}),i={baseLanes:i.baseLanes|n,cachePool:a}),r.memoizedState=i,r.childLanes=E_(e,o,n),t.memoizedState=w_,m_(e.child,r)):(dp(t),n=e.child,e=n.sibling,n=hl(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&((o=t.deletions)===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function t1(e,t){return t=n1({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function n1(e,t){return e=pl(22,e,null,t),e.lanes=0,e}function r1(e,t,n){return _f(t,e.child,null,n),e=t1(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function i1(e,t,n,r,i,a,o,c){if(n)return t.flags&256?(dp(t),t.flags&=-257,r1(e,t,c)):t.memoizedState===null?(mp(),a=i.fallback,o=t.mode,i=n1({mode:`visible`,children:i.children},o),a=vl(a,o,c,null),a.flags|=2,i.return=t,a.return=t,i.sibling=a,t.child=i,_f(t,e.child,null,c),i=t.child,i.memoizedState=T_(c),i.childLanes=E_(e,r,c),t.memoizedState=w_,m_(null,i)):(mp(),t.child=e.child,t.flags|=128,null);if(dp(t),ex(a)){if(r=a.nextSibling&&a.nextSibling.dataset)var l=r.dgst;return(r=l)!==``&&(i=Error(s(419)),i.stack=``,i.digest=r,xu({value:i,source:null,stack:null})),r1(e,t,c)}if(R||nd(e,t,c,!1),r=(c&e.childLanes)!==0,R||r){if(ip.current!==null)return r1(e,t,c);if((r=G)!==null&&(i=Tn(r,c))!==0&&i!==o.retryLane)throw o.retryLane=i,cl(e,i),i4(r,e,i),c_;return E8(a)||g4(),r1(e,t,c)}return E8(a)?(t.flags|=192,t.child=e.child,null):(e=o.treeContext,A=nx(a.nextSibling),du=t,j=!0,fu=null,pu=!1,e!==null&&uu(t,e),t=t1(t,i.children),t.flags|=0x8001000,t)}function a1(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),ed(e.return,t,n)}function o1(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&yp(n)===null&&(t=e),e=e.sibling}return t}function s1(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function c1(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function l1(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=gp.current;if(t.flags&128)return _p(t,o),null;var s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,_p(t,o),i===`backwards`&&e!==null?(c1(e),l_(e,t,r,n),c1(e)):l_(e,t,r,n),r=j?eu:0,!s&&e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&a1(e,n,t);else if(e.tag===19)a1(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`backwards`:(n=o1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null,c1(t)),s1(t,!0,i,null,a,r);break;case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if((e=i.alternate)!==null&&yp(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}s1(t,!0,n,null,a,r);break;case`together`:s1(t,!1,null,null,void 0,r);break;case`independent`:t.memoizedState=null;break;default:(n=o1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),s1(t,!1,i,n,a,r)}return t.child}function u1(e,t,n){var r=t.pendingProps;return Tu(t,t.type,r.value),l_(e,t,r.children,n),t.child}function d1(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),i2|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(nd(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,n=hl(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=hl(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function f1(e,t){return(e.lanes&t)!==0||!!((e=e.dependencies)!==null&&rd(e))}function p1(e,t,n){switch(t.tag){case 3:ot(t,t.stateNode.containerInfo),Tu(t,M,e.memoizedState.cache),yu();break;case 27:case 5:ct(t);break;case 4:ot(t,t.stateNode.containerInfo);break;case 10:Tu(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,fp(t),null;break;case 13:var r=t.memoizedState;if(r!==null){if(r.dehydrated!==null)return dp(t),t.flags|=128,null;r=nd(e,t,n,!1);var i=t.child.childLanes;return r||(n&i)!==0?e1(e,t,n):(dp(t),(e=d1(e,t,n))===null?null:e.sibling)}dp(t);break;case 19:if(t.flags&128)return l1(e,t,n);if(i=!!(e.flags&128),r=(n&t.childLanes)!==0,r||=(nd(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return l1(e,t,n);t.flags|=128}if((i=t.memoizedState)!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),_p(t,gp.current),r)break;return null;case 22:return t.lanes=0,p_(e,t,n,t.pendingProps);case 24:Tu(t,M,e.memoizedState.cache)}return d1(e,t,n)}function m1(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)R=!0;else{if(!f1(e,n)&&!(t.flags&128))return R=!1,p1(e,t,n);R=!!(e.flags&131072)}}else R=!1,j&&t.flags&1048576&&su(t,eu,t.index);switch(t.lanes=0,t.tag){case 16:e:{var r=t.pendingProps;if(e=sf(t.elementType),t.type=e,typeof e==`function`)ml(e)?(r=Tg(e,r),t.tag=1,t=S_(null,t,e,r,n)):(t.tag=0,t=b_(null,t,e,r,n));else{if(e!=null){var i=e.$$typeof;if(i===de){t.tag=11,t=u_(null,t,e,r,n);break e}if(i===w){t.tag=14,t=d_(null,t,e,r,n);break e}if(i===ue){t.tag=10,t.type=e,t=u1(null,t,n);break e}}throw t=Ce(e)||e,Error(s(306,t,``))}}return t;case 0:return b_(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,i=Tg(r,t.pendingProps),S_(e,t,r,i,n);case 3:e:{if(ot(t,t.stateNode.containerInfo),e===null)throw Error(s(387));r=t.pendingProps;var a=t.memoizedState;i=a.element,xf(e,t),tp(t,r,null,n);var o=t.memoizedState;if(r=o.cache,Tu(t,M,r),r!==a.cache&&td(t,[M],n,!0),ep(),r=o.element,a.isDehydrated){if(a={element:r,isDehydrated:!1,cache:o.cache},t.updateQueue.baseState=a,t.memoizedState=a,t.flags&256){t=C_(e,t,r,n);break e}if(r!==i){i=Cl(Error(s(424)),t),xu(i),t=C_(e,t,r,n);break e}for(e=(e=t.stateNode.containerInfo).nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,A=nx(e.firstChild),du=t,j=!0,fu=null,pu=!0,n=vf(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|0x8001000,n=n.sibling}else{if(yu(),r===i){t=d1(e,t,n);break e}l_(e,t,r,n)}t=t.child}return t;case 26:return y_(e,t),e===null?(n=gx(t.type,null,t.pendingProps,null))?t.memoizedState=n:j||(t.stateNode=ob(t.type,t.pendingProps,it.current,t)):t.memoizedState=gx(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return ct(t),e===null&&j&&(r=t.stateNode=sx(t.type,t.pendingProps,it.current),du=t,pu=!0,i=A,hb(t.type)?(rx=i,A=nx(r.firstChild)):A=i),l_(e,t,t.pendingProps.children,n),y_(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&j&&((i=r=A)&&((r=C8(r,t.type,t.pendingProps,pu))===null?i=!1:(t.stateNode=r,du=t,A=nx(r.firstChild),pu=!1,i=!0)),i||hu(t)),ct(t),i=t.type,a=t.pendingProps,o=e===null?null:e.memoizedProps,r=a.children,sb(i,a)?r=null:o!==null&&sb(i,o)&&(t.flags|=32),t.memoizedState!==null&&(i=nm(e,t,am,null,null,n),_5._currentValue=i),y_(e,t),l_(e,t,r,n),t.child;case 6:return e===null&&j&&((e=n=A)&&((n=w8(n,t.pendingProps,pu))===null?e=!1:(t.stateNode=n,du=t,A=null,e=!0)),e||hu(t)),null;case 13:return e1(e,t,n);case 4:return ot(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=_f(t,null,r,n):l_(e,t,r,n),t.child;case 11:return u_(e,t,t.type,t.pendingProps,n);case 7:return r=t.pendingProps,y_(e,t),l_(e,t,r,n),t.child;case 8:case 12:return l_(e,t,t.pendingProps.children,n),t.child;case 10:return u1(e,t,n);case 9:return i=t.type._context,r=t.pendingProps.children,id(t),i=ad(i),r=r(i),t.flags|=1,l_(e,t,r,n),t.child;case 14:return d_(e,t,t.type,t.pendingProps,n);case 15:return f_(e,t,t.type,t.pendingProps,n);case 19:return l1(e,t,n);case 31:return v_(e,t,n);case 22:return p_(e,t,n,t.pendingProps);case 24:return id(t),r=ad(M),e===null?((i=wd())===null&&(i=G,a=dd(),i.pooledCache=a,a.refCount++,a!==null&&(i.pooledCacheLanes|=n),i=a),t.memoizedState={parent:r,cache:i},bf(t),Tu(t,M,i)):((e.lanes&n)!==0&&(xf(e,t),tp(t,null,null,n),ep()),i=e.memoizedState,a=t.memoizedState,i.parent===r?(r=a.cache,Tu(t,M,r),r!==i.cache&&td(t,[M],n,!0)):(i={parent:r,cache:r},t.memoizedState=i,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=i),Tu(t,M,r))),l_(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),(r=t.pendingProps).name!=null&&r.name!==`auto`?t.flags|=e===null?18882560:18874368:j&&cu(t),e!==null&&e.memoizedProps.name!==r.name?t.flags|=4194816:y_(e,t),l_(e,t,r.children,n),t.child;case 29:throw t.pendingProps}throw Error(s(156,t.tag))}function h1(e){e.flags|=4}function g1(e,t,n,r,i){var a;if((a=!!(e.mode&32))&&(a=n===null?i5(t,r):i5(t,r)&&(r.src!==n.src||r.srcSet!==n.srcSet)),a){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(p4())e.flags|=8192;else throw cf=rf,tf}}else e.flags&=-16777217}function _1(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!a5(t)){if(p4())e.flags|=8192;else throw cf=rf,tf}}function v1(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:yn(),e.lanes|=t,c2|=t)}function y1(e,t){if(!j)switch(e.tailMode){case`visible`:break;case`collapsed`:for(var n=e.tail,r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function z(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&0x47f00000,r|=i.flags&0x47f00000,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function b1(e,t,n){var r=t.pendingProps;switch(lu(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:case 1:return z(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),Eu(M),st(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(vu(t)?h1(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,bu())),z(t),null;case 26:var i=t.type,a=t.memoizedState;return e===null?(h1(t),a===null?(z(t),g1(t,i,null,r,n)):(z(t),_1(t,a))):a?a===e.memoizedState?(z(t),t.flags&=-16777217):(h1(t),z(t),_1(t,a)):((e=e.memoizedProps)!==r&&h1(t),z(t),g1(t,i,e,r,n)),null;case 27:if(lt(t),n=it.current,i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&h1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return z(t),t.subtreeFlags&=-33554433,null}e=nt.current,vu(t)?gu(t,e):(e=sx(i,r,n),t.stateNode=e,h1(t))}return z(t),t.subtreeFlags&=-33554433,null;case 5:if(lt(t),i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&h1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return z(t),t.subtreeFlags&=-33554433,null}if(a=nt.current,vu(t))gu(t,a);else{var o=rb(it.current);switch(a){case 1:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case 2:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;default:switch(i){case`svg`:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case`math`:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;case`script`:a=o.createElement(`div`),a.innerHTML=`<script><\/script>`,a=a.removeChild(a.firstChild);break;case`select`:a=typeof r.is==`string`?o.createElement(`select`,{is:r.is}):o.createElement(`select`),r.multiple?a.multiple=!0:r.size&&(a.size=r.size);break;default:a=typeof r.is==`string`?o.createElement(i,{is:r.is}):o.createElement(i)}}a[ir]=t,a[ar]=r;e:for(o=t.child;o!==null;){if(o.tag===5||o.tag===6)a.appendChild(o.stateNode);else if(o.tag!==4&&o.tag!==27&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===t)break;for(;o.sibling===null;){if(o.return===null||o.return===t)break e;o=o.return}o.sibling.return=o.return,o=o.sibling}switch(t.stateNode=a,C6(a,i,r),i){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break;case`img`:r=!0;break;default:r=!1}r&&h1(t)}}return z(t),t.subtreeFlags&=-33554433,g1(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&h1(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(s(166));if(e=it.current,vu(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,(i=du)!==null)switch(i.tag){case 27:case 5:r=i.memoizedProps}e[ir]=t,(e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||x6(e.nodeValue,n)))||hu(t,!0)}else e=rb(e).createTextNode(r),e[ir]=t,t.stateNode=e}return z(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=vu(t),n!==null){if(e===null){if(!r)throw Error(s(318));if(e=t.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(557));e[ir]=t}else yu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;z(t),e=!1}else n=bu(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(hp(t),t):(hp(t),null);if(t.flags&128)throw Error(s(558))}return z(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(i=vu(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(s(318));if(i=t.memoizedState,!(i=i===null?null:i.dehydrated))throw Error(s(317));i[ir]=t}else yu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;z(t),i=!1}else i=bu(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=i),i=!0;if(!i)return t.flags&256?(hp(t),t):(hp(t),null)}return hp(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,i=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(i=r.alternate.memoizedState.cachePool.pool),a=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(a=r.memoizedState.cachePool.pool),a!==i&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),v1(t,t.updateQueue),z(t),null);case 4:return st(),e===null&&d6(t.stateNode.containerInfo),t.flags|=67108864,z(t),null;case 10:return Eu(t.type),z(t),null;case 19:if(vp(t),(r=t.memoizedState)===null)return z(t),null;if(i=!!(t.flags&128),(a=r.rendering)===null){if(i)y1(r,!1);else{if(Y!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if((a=yp(e))!==null){for(t.flags|=128,y1(r,!1),e=a.updateQueue,t.updateQueue=e,v1(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)gl(n,e),n=n.sibling;return _p(t,gp.current&1|2),j&&ou(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&St()>m2&&(t.flags|=128,i=!0,y1(r,!1),t.lanes=4194304)}}else{if(!i){if((e=yp(a))!==null){if(t.flags|=128,i=!0,e=e.updateQueue,t.updateQueue=e,v1(t,e),y1(r,!0),r.tail===null&&r.tailMode!==`collapsed`&&r.tailMode!==`visible`&&!a.alternate&&!j)return z(t),null}else 2*St()-r.renderingStartTime>m2&&n!==536870912&&(t.flags|=128,i=!0,y1(r,!1),t.lanes=4194304)}r.isBackwards?(a.sibling=t.child,t.child=a):((e=r.last)===null?t.child=a:e.sibling=a,r.last=a)}if(r.tail!==null){e=r.tail;e:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break e}n=n.sibling}n=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=St(),e.sibling=null,a=gp.current,a=i?a&1|2:a&1,r.tailMode===`visible`||r.tailMode===`collapsed`||!n||j?_p(t,a):(n=a,O(lp,t),O(gp,n),up===null&&(up=t)),j&&ou(t,r.treeForkCount),e}return z(t),null;case 22:case 23:return hp(t),cp(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(z(t),t.subtreeFlags&6&&(t.flags|=8192)):z(t),(n=t.updateQueue)!==null&&v1(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&D(Cd),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),Eu(M),z(t),null;case 25:return null;case 30:return t.flags|=33554432,z(t),null}throw Error(s(156,t.tag))}function x1(e,t){switch(lu(t),t.tag){case 1:return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 3:return Eu(M),st(),(e=t.flags)&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return lt(t),null;case 31:if(t.memoizedState!==null){if(hp(t),t.alternate===null)throw Error(s(340));yu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 13:if(hp(t),(e=t.memoizedState)!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));yu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 19:return vp(t),(e=t.flags)&65536?(t.flags=e&-65537|128,(e=t.memoizedState)!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return st(),null;case 10:return Eu(t.type),null;case 22:case 23:return hp(t),cp(),e!==null&&D(Cd),(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 24:return Eu(M),null;default:return null}}function S1(e,t){switch(lu(t),t.tag){case 3:Eu(M),st();break;case 26:case 27:case 5:lt(t);break;case 4:st();break;case 31:t.memoizedState!==null&&hp(t);break;case 13:hp(t);break;case 19:vp(t);break;case 10:Eu(t.type);break;case 22:case 23:hp(t),cp(),e!==null&&D(Cd);break;case 24:Eu(M)}}function C1(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){Z(t,t.return,e)}}function w1(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){Z(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){Z(t,t.return,e)}}function T1(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{rp(t,n)}catch(t){Z(e,e.return,t)}}}function E1(e,t,n){n.props=Tg(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){Z(e,t,n)}}function e0(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var i=e.stateNode,a=Tc(e.memoizedProps,i);(i.ref===null||i.ref.name!==a)&&(i.ref=e8(a)),r=i.ref;break;case 7:if(e.stateNode===null){var o=new t8(e);m(e.child,!1,v8,o,void 0,void 0),e.stateNode=o}r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){Z(e,t,n)}}function t0(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){Z(e,t,n)}finally{e.refCleanup=null,(e=e.alternate)!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){Z(e,t,n)}else n.current=null}}function n0(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)b8(e.stateNode,t[n])}function r0(e){for(var t=e.return;t!==null&&(o0(t)&&b8(e.stateNode,t.stateNode),!a0(t));)t=t.return}function i0(e){for(var t=e.return;t!==null&&(o0(t)&&x8(e.stateNode,t.stateNode),!a0(t));)t=t.return}function a0(e){return e.tag===5||e.tag===3||e.tag===27}function o0(e){return e&&e.tag===7&&e.stateNode!==null}function s0(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){Z(e,e.return,t)}}function c0(e,t,n){try{var r=e.stateNode;T6(r,e.type,n,t),r[ar]=t}catch(t){Z(e,e.return,t)}}function l0(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&hb(e.type)||e.tag===4}function u0(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||l0(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&hb(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function d0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(i,t):((t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).appendChild(i),(n=n._reactRootContainer)!=null||t.onclick!==null||(t.onclick=Ei)),n0(e,r),k=!0;else if(i!==4&&(i===27&&(n0(e,r),r=null,hb(e.type)&&(n=e.stateNode,t=null)),(e=e.child)!==null))for(d0(e,t,n,r),e=e.sibling;e!==null;)d0(e,t,n,r),e=e.sibling}function f0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?n.insertBefore(i,t):n.appendChild(i),n0(e,r),k=!0;else if(i!==4&&(i===27&&(n0(e,r),r=null,hb(e.type)&&(n=e.stateNode)),(e=e.child)!==null))for(f0(e,t,n,r),e=e.sibling;e!==null;)f0(e,t,n,r),e=e.sibling}function p0(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);C6(t,r,n),t[ir]=e,t[ar]=n}catch(t){Z(e,e.return,t)}}var m0=!1,h0=null;function g0(e){(e.tag===30||e.subtreeFlags&33554432)&&(m0=!0)}var _0=null;function v0(){var e=_0;return _0=null,e}var y0=0;function b0(e,t,n,r,i){return y0=0,x0(e.child,t,n,r,i)}function x0(e,t,n,r,i){for(var a=!1;e!==null;){if(e.tag===5){var o=e.stateNode;if(r!==null){var s=xb(o);r.push(s),s.view&&(a=!0)}else a||xb(o).view&&(a=!0);m0=!0,vb(o,y0===0?t:t+`_`+y0,n),y0++}else e.tag===22&&e.memoizedState!==null||e.tag===30&&i||x0(e.child,t,n,r,i)&&(a=!0);e=e.sibling}return a}function S0(e,t){for(;e!==null;)e.tag===5?yb(e.stateNode,e.memoizedProps):e.tag===22&&e.memoizedState!==null||e.tag===30&&t||S0(e.child,t),e=e.sibling}function C0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(C0(e),e.tag===30&&e.flags&18874368&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name===`auto`)throw Error(s(544));var n=t.name;(t=el(t.default,t.share))!==`none`&&(b0(e,n,t,null,!1)||S0(e.child,!1))}e=e.sibling}}function w0(e,t){if(e.tag===30){var n=e.stateNode,r=e.memoizedProps,i=Tc(r,n),a=el(r.default,n.paired?r.share:r.enter);a===`none`?C0(e):b0(e,i,a,null,!1)?(C0(e),n.paired||t||r4(e,r.onEnter)):S0(e.child,!1)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)w0(e,t),e=e.sibling;else C0(e)}function T0(e){if(h0!==null&&h0.size!==0){var t=h0;if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var n=e.memoizedProps,r=n.name;if(r!=null&&r!==`auto`){var i=t.get(r);if(i!==void 0){var a=el(n.default,n.share);if(a!==`none`&&(b0(e,r,a,null,!1)?(a=e.stateNode,i.paired=a,a.paired=i,r4(e,n.onShare)):S0(e.child,!1)),t.delete(r),t.size===0)break}}}T0(e)}e=e.sibling}}}function E0(e){if(e.tag===30){var t=e.memoizedProps,n=Tc(t,e.stateNode),r=h0===null?void 0:h0.get(n),i=el(t.default,r===void 0?t.exit:t.share);i!==`none`&&(b0(e,n,i,null,!1)?r===void 0?r4(e,t.onExit):(i=e.stateNode,r.paired=i,i.paired=r,h0.delete(n),r4(e,t.onShare)):S0(e.child,!1)),h0!==null&&T0(e)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)E0(e),e=e.sibling;else h0!==null&&T0(e)}function ev(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=Tc(t,e.stateNode);t=el(t.default,t.update),e.flags&=-5,t!==`none`&&b0(e,n,t,e.memoizedState=[],!1)}else e.subtreeFlags&33554432&&ev(e);e=e.sibling}}function tv(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var t=e.stateNode;t.paired!==null&&(t.paired=null,S0(e.child,!1))}tv(e)}e=e.sibling}}function nv(e){if(e.tag===30)e.stateNode.paired=null,S0(e.child,!1),tv(e);else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)nv(e),e=e.sibling;else tv(e)}function rv(e){for(e=e.child;e!==null;)e.tag===30?S0(e.child,!1):e.subtreeFlags&33554432&&rv(e),e=e.sibling}function iv(e,t,n,r,i,a,o){for(var s=!1;t!==null;){if(t.tag===5){var c=t.stateNode;if(a!==null&&y0<a.length){var l=a[y0],u=xb(c);(l.view||u.view)&&(s=!0);var d;if(d=!(e.flags&4)){if(u.clip)d=!0;else{d=l.rect;var f=u.rect;d=d.y!==f.y||d.x!==f.x||d.height!==f.height||d.width!==f.width}}d&&(e.flags|=4),u.abs?u=!l.abs:(l=l.rect,u=u.rect,u=l.height!==u.height||l.width!==u.width),u&&(e.flags|=32)}else e.flags|=32;e.flags&4&&vb(c,y0===0?n:n+`_`+y0,i),s&&e.flags&4||(_0===null&&(_0=[]),_0.push(c,y0===0?r:r+`_`+y0,t.memoizedProps)),y0++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&o?e.flags|=t.flags&32:iv(e,t.child,n,r,i,a,o)&&(s=!0));t=t.sibling}return s}function av(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,r=e.stateNode,i=Tc(n,r),a=el(n.default,n.update);if(t){r=r.clones;var o=r===null?null:r.map(Sb)}else o=e.memoizedState,e.memoizedState=null;r=e;var s=e.child;y0=0,i=iv(r,s,i,i,a,o,!1),e.flags&4&&i&&(t||r4(e,n.onUpdate))}else e.subtreeFlags&33554432&&av(e,t);e=e.sibling}}var B=!1,V=!1,ov=!1,sv=!1,cv=typeof WeakSet==`function`?WeakSet:Set,H=null,lv=!1,uv=!1,dv=!1,fv=!1;function pv(e,t,n){if(e=e.containerInfo,tb=T5,e=tc(e),nc(e)){if(`selectionStart`in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var i=r.getSelection&&r.getSelection();if(i&&i.rangeCount!==0){r=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{r.nodeType,o.nodeType}catch{r=null;break e}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;t:for(;;){for(var m;f!==r||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break t;if(p===r&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}r=c===-1||l===-1?null:{start:c,end:l}}else r=null}r||={start:0,end:0}}else r=null;for(nb={focusedElem:e,selectionRange:r},T5=!1,n=(n&335544064)===n,H=t,t=n?9270:1024;H!==null;){if(e=H,n&&(r=e.deletions)!==null)for(a=0;a<r.length;a++)n&&E0(r[a]);if(e.alternate===null&&e.flags&2)n&&g0(e),mv(n);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&n&&E0(r),mv(n);continue}if(r!==null&&r.memoizedState!==null){n&&g0(e),mv(n);continue}}r=e.child,(e.subtreeFlags&t)!==0&&r!==null?(r.return=e,H=r):(n&&ev(e),mv(n))}}h0=null}function mv(e){for(;H!==null;){var t=H,n=e,r=t.alternate,i=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if(i&1024&&r!==null){n=void 0,i=r.memoizedProps,r=r.memoizedState;var a=t.stateNode;try{var o=Tg(t.type,i);n=a.getSnapshotBeforeUpdate(o,r),a.__reactInternalSnapshotBeforeUpdate=n}catch(e){Z(t,t.return,e)}}break;case 3:if(i&1024){if(r=t.stateNode.containerInfo,(n=r.nodeType)===9)S8(r);else if(n===1)switch(r.nodeName){case`HEAD`:case`HTML`:case`BODY`:S8(r);break;default:r.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&r!==null&&(n=Tc(r.memoizedProps,r.stateNode),i=t.memoizedProps,(i=el(i.default,i.update))!==`none`&&b0(r,n,i,r.memoizedState=[],!0));break;default:if(i&1024)throw Error(s(163))}if((r=t.sibling)!==null){r.return=t.return,H=r;break}H=t.return}}function hv(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:sy(e,n),r&4&&C1(5,n);break;case 1:if(sy(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){Z(n,n.return,e)}else{var i=Tg(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){Z(n,n.return,e)}}}r&64&&T1(n),r&512&&e0(n,n.return);break;case 3:if(sy(e,n),r&64&&(e=n.updateQueue)!==null){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:case 1:t=n.child.stateNode}try{rp(e,t)}catch(e){Z(n,n.return,e)}}break;case 27:t===null&&r&4&&p0(n);case 26:case 5:sy(e,n),t===null&&r&4&&s0(n),r&512&&e0(n,n.return);break;case 12:sy(e,n);break;case 31:sy(e,n),r&4&&Cv(e,n);break;case 13:sy(e,n),r&4&&wv(e,n),r&64&&(e=n.memoizedState)!==null&&(e=e.dehydrated)!==null&&(n=p3.bind(null,n),tx(e,n));break;case 22:if(!(r=n.memoizedState!==null||B)){var a=t!==null&&t.memoizedState!==null||V;t=B,i=V,B=r,(V=a)&&!i?(r=2,n.subtreeFlags&8772&&(r|=1),ly(e,n,r)):sy(e,n),B=t,V=i}break;case 30:sy(e,n),r&512&&e0(n,n.return);break;case 7:r&512&&e0(n,n.return);default:sy(e,n)}}function gv(e,t){for(e=e.child;e!==null;)_v(e,t),e=e.sibling}function _v(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var r=n.style;typeof r.setProperty==`function`?r.setProperty(`display`,`none`,`important`):r.display=`none`}else{var i=e.stateNode,a=e.memoizedProps.style,o=a!=null&&a.hasOwnProperty(`display`)?a.display:null;i.style.display=o==null||typeof o==`boolean`?``:(``+o).trim()}}catch(t){Z(e,e.return,t)}vv(e,t);break;case 6:try{e.stateNode.nodeValue=t?``:e.memoizedProps,k=!0}catch(t){Z(e,e.return,t)}break;case 18:try{var s=e.stateNode;t?_b(s,!0):_b(e.stateNode,!1)}catch(t){Z(e,e.return,t)}break;case 22:case 23:e.memoizedState===null&&gv(e,t);break;default:gv(e,t)}}function vv(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var n=e,r=t;switch(n.tag){case 4:_v(n,r);break e;case 22:n.memoizedState===null&&vv(n,r);break e;default:vv(n,r)}}e=e.sibling}}function yv(e){var t=e.alternate;t!==null&&(e.alternate=null,yv(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode)!==null&&pr(t),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var U=null,bv=!1;function xv(e,t,n){for(n=n.child;n!==null;)Sv(e,t,n),n=n.sibling}function Sv(e,t,n){if(on&&typeof on.onCommitFiberUnmount==`function`)try{on.onCommitFiberUnmount(an,n)}catch{}switch(n.tag){case 26:V||t0(n,t),xv(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!V&&(n=n.stateNode).parentNode.removeChild(n);break;case 27:V||t0(n,t),i0(n);var r=U,i=bv;hb(n.type)&&(U=n.stateNode,bv=!1),xv(e,t,n),cx(n.stateNode,n.type,n.memoizedProps),U=r,bv=i;break;case 5:V||t0(n,t),i0(n);case 6:if(n.tag===6&&i0(n),r=U,i=bv,U=null,xv(e,t,n),U=r,bv=i,U!==null){if(bv)try{(U.nodeType===9?U.body:U.nodeName===`HTML`?U.ownerDocument.body:U).removeChild(n.stateNode),k=!0}catch(e){Z(n,t,e)}else try{U.removeChild(n.stateNode),k=!0}catch(e){Z(n,t,e)}}break;case 18:U!==null&&(bv?(e=U,gb(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),w7(e)):gb(U,n.stateNode));break;case 4:r=U,i=bv,U=n.stateNode.containerInfo,bv=!0,xv(e,t,n),U=r,bv=i;break;case 0:case 11:case 14:case 15:w1(2,n,t),V||w1(4,n,t),xv(e,t,n);break;case 1:V||(t0(n,t),typeof(r=n.stateNode).componentWillUnmount==`function`&&E1(n,t,r)),xv(e,t,n);break;case 21:xv(e,t,n);break;case 22:V=(r=V)||n.memoizedState!==null,xv(e,t,n),V=r;break;case 30:t0(n,t),xv(e,t,n);break;case 7:V||t0(n,t),xv(e,t,n);break;default:xv(e,t,n)}}function Cv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null){e=e.dehydrated;try{w7(e)}catch(e){Z(t,t.return,e)}}}function wv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null&&(e=e.dehydrated)!==null)try{w7(e)}catch(e){Z(t,t.return,e)}}function Tv(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new cv),t;case 22:return e=e.stateNode,(t=e._retryCache)===null&&(t=e._retryCache=new cv),t;default:throw Error(s(435,e.tag))}}function Ev(e,t){var n=Tv(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=m3.bind(null,e,t);t.then(r,r)}})}function ey(e,t,n){var r=t.deletions;if(r!==null)for(var i=0;i<r.length;i++){var a=r[i],o=e,c=t,l=c;e:for(;l!==null;){switch(l.tag){case 27:if(hb(l.type)){U=l.stateNode,bv=!1;break e}break;case 5:U=l.stateNode,bv=!1;break e;case 3:case 4:U=l.stateNode.containerInfo,bv=!0;break e}l=l.return}if(U===null)throw Error(s(160));Sv(o,c,a),U=null,bv=!1,(o=a.alternate)!==null&&(o.return=null),a.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)ny(t,e,n),t=t.sibling}var ty=null;function ny(e,t,n){var r=e.alternate,i=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(i&4&&(r=e.updateQueue,(r=r===null?null:r.events)!==null))for(var a=0;a<r.length;a++){var o=r[a];o.ref.impl=o.nextImpl}ey(t,e,n),ry(e),i&4&&(w1(3,e,e.return),C1(3,e),w1(5,e,e.return));break;case 1:ey(t,e,n),ry(e),i&512&&(V||r===null||t0(r,r.return)),i&64&&B&&(e=e.updateQueue)!==null&&(t=e.callbacks)!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t));break;case 26:if(a=ty,ey(t,e,n),ry(e),i&512&&(V||r===null||t0(r,r.return)),i&4){if(i=r===null?null:r.memoizedState,n=e.memoizedState,r===null){if(n===null){if(e.stateNode===null){if(B)e.stateNode=ob(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,n=e.memoizedProps,i=a.ownerDocument||a;t:switch(t){case`title`:(!(r=i.getElementsByTagName(`title`)[0])||r[dr]||r[ir]||r.namespaceURI===`http://www.w3.org/2000/svg`||r.hasAttribute(`itemprop`))&&(r=i.createElement(t),i.head.insertBefore(r,i.querySelector(`head > title`))),C6(r,t,n),r[ir]=e,vr(r),t=r;break e;case`link`:if(a=t5(`link`,`href`,i).get(t+(n.href||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&r.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&r.getAttribute(`title`)===(n.title==null?null:n.title)&&r.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){a.splice(o,1);break t}}r=i.createElement(t),C6(r,t,n),i.head.appendChild(r);break;case`meta`:if(a=t5(`meta`,`content`,i).get(t+(n.content||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`content`)===(n.content==null?null:``+n.content)&&r.getAttribute(`name`)===(n.name==null?null:n.name)&&r.getAttribute(`property`)===(n.property==null?null:n.property)&&r.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&r.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){a.splice(o,1);break t}}r=i.createElement(t),C6(r,t,n),i.head.appendChild(r);break;default:throw Error(s(468,t))}r[ir]=e,vr(r),t=r}e.stateNode=t}}else B||n5(a,e.type,e.stateNode)}else e.stateNode=Cx(a,n,e.memoizedProps)}else i===n?n===null&&e.stateNode!==null&&c0(e,e.memoizedProps,r.memoizedProps):(i===null?(t=r.stateNode)===null||V||t.parentNode.removeChild(t):i.count--,n===null?B||n5(a,e.type,e.stateNode):Cx(a,n,e.memoizedProps))}break;case 27:ey(t,e,n),ry(e),i&512&&(V||r===null||t0(r,r.return)),r!==null&&i&4&&c0(e,e.memoizedProps,r.memoizedProps);break;case 5:if(a=ov,ov=!1,ey(t,e,n),ov=a,ry(e),i&512&&(V||r===null||t0(r,r.return)),e.flags&32){t=e.stateNode;try{vi(t,``),k=!0}catch(t){Z(e,e.return,t)}}i&4&&e.stateNode!=null&&(t=e.memoizedProps,c0(e,t,r===null?t:r.memoizedProps)),i&1024&&(sv=!0);break;case 6:if(ey(t,e,n),ry(e),i&4){if(e.stateNode===null)throw Error(s(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,k=!0}catch(t){Z(e,e.return,t)}}break;case 3:if(k=!1,e5=null,a=ty,ty=fx(t.containerInfo),ey(t,e,n),ty=a,ry(e),i&4&&r!==null&&r.memoizedState.isDehydrated)try{w7(t.containerInfo)}catch(t){Z(e,e.return,t)}sv&&(sv=!1,iy(e)),k=!1;break;case 4:i=ov,ov=B,r=ti(),a=ty,ty=fx(e.stateNode.containerInfo),ey(t,e,n),ry(e),ty=a,k&&uv&&(dv=!0),k=r,ov=i;break;case 12:ey(t,e,n),ry(e);break;case 31:ey(t,e,n),ry(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,Ev(e,t));break;case 13:ey(t,e,n),ry(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(f2=St()),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,Ev(e,t));break;case 22:a=e.memoizedState!==null,o=r!==null&&r.memoizedState!==null;var c=B,l=V,u=ov;B=c||a,ov=u||a,V=l||o,ey(t,e,n),V=l,ov=u,B=c,ry(e),i&8192&&(t=e.stateNode,t._visibility=a?t._visibility&-2:t._visibility|1,!a||r===null||o||B||V||(t=o||V,n=B,r=V,B=a||B,V=t,cy(e,2),B=n,V=r),!a&&ov||gv(e,a)),i&4&&(t=e.updateQueue)!==null&&(n=t.retryQueue)!==null&&(t.retryQueue=null,Ev(e,n));break;case 19:ey(t,e,n),ry(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,Ev(e,t));break;case 30:i&512&&(V||r===null||t0(r,r.return)),i=ti(),a=uv,o=(n&335544064)===n,c=e.memoizedProps,uv=o&&el(c.default,c.update)!==`none`,ey(t,e,n),ry(e),o&&r!==null&&k&&(e.flags|=4),uv=a,k=i;break;case 21:break;case 7:i&512&&(V||r===null||t0(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:ey(t,e,n),ry(e)}}function ry(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(l0(r)){n=r;break}r=r.return}r=null;for(var i=e.return;i!==null;){if(o0(i)){var a=i.stateNode;r===null?r=[a]:r.push(a)}if(a0(i))break;i=i.return}var o=r;if(n==null)throw Error(s(160));switch(n.tag){case 27:var c=n.stateNode;f0(e,u0(e),c,o);break;case 5:var l=n.stateNode;n.flags&32&&(vi(l,``),n.flags&=-33),f0(e,u0(e),l,o);break;case 3:case 4:var u=n.stateNode.containerInfo;d0(e,u0(e),u,o);break;default:throw Error(s(161))}}catch(t){Z(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function iy(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;iy(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,T5=!0,t.reset(),T5=!1),e=e.sibling}}function ay(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)oy(t,e),t=t.sibling;else av(t,!1)}function oy(e,t){var n=e.alternate;if(n===null)w0(e,!1);else switch(e.tag){case 3:if(fv=lv=!1,v0(),ay(t,e),!lv&&!dv){if((e=_0)!==null)for(var r=0;r<e.length;r+=3){n=e[r];var i=e[r+1];yb(n,e[r+2]),(n=n.ownerDocument.documentElement)!==null&&n.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(`+i+`)`})}e=t.containerInfo,(e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===``&&(e.style.viewTransitionName=`none`,e.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(root)`}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition`})),fv=!0}_0=null;break;case 5:ay(t,e);break;case 4:r=lv,lv=!1,ay(t,e),lv&&(dv=!0),lv=r;break;case 22:e.memoizedState===null&&(n.memoizedState===null?ay(t,e):w0(e,!1));break;case 30:r=lv,i=v0(),lv=!1,ay(t,e),lv&&(e.flags|=4);var a=e.memoizedProps,o=e.stateNode;t=Tc(a,o),o=Tc(n.memoizedProps,o);var s=el(a.default,a.update);s===`none`?t=!1:(a=n.memoizedState,n.memoizedState=null,n=e.child,y0=0,t=iv(e,n,t,o,s,a,!0),y0!==(a===null?0:a.length)&&(e.flags|=32)),e.flags&4&&t?(r4(e,e.memoizedProps.onUpdate),_0=i):i!==null&&(i.push.apply(i,_0),_0=i),lv=e.flags&32?!0:r;break;default:ay(t,e)}}function sy(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)hv(e,t.alternate,t),t=t.sibling}function cy(e,t){for(e=e.child;e!==null;){var n=e,r=t;switch(n.tag){case 0:case 11:case 14:case 15:w1(4,n,n.return),cy(n,r);break;case 1:t0(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount==`function`&&E1(n,n.return,i),cy(n,r);break;case 27:r&2&&cx(n.stateNode,n.type,n.memoizedProps);case 5:t0(n,n.return),n.tag!==5&&n.tag!==27||i0(n),cy(n,r);break;case 6:i0(n);break;case 26:t0(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||V||i.parentNode.removeChild(i),cy(n,r);break;case 22:n.memoizedState===null&&cy(n,r);break;case 30:t0(n,n.return),cy(n,r);break;case 7:t0(n,n.return);default:cy(n,r)}e=e.sibling}}function ly(e,t,n){for(n=t.subtreeFlags&8772?n:n&-2,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags,s=!!(n&1);switch(a.tag){case 0:case 11:case 15:ly(i,a,n),C1(4,a);break;case 1:if(ly(i,a,n),r=a,typeof(i=r.stateNode).componentDidMount==`function`)try{i.componentDidMount()}catch(e){Z(r,r.return,e)}if(r=a,(i=r.updateQueue)!==null){var c=r.stateNode;try{var l=i.shared.hiddenCallbacks;if(l!==null)for(i.shared.hiddenCallbacks=null,i=0;i<l.length;i++)np(l[i],c)}catch(e){Z(r,r.return,e)}}s&&o&64&&T1(a),e0(a,a.return);break;case 27:n&2&&p0(a);case 5:a.tag!==5&&a.tag!==27||r0(a),ly(i,a,n),s&&r===null&&o&4&&s0(a),e0(a,a.return);break;case 6:r0(a);break;case 26:c=a.stateNode,a.memoizedState!==null||c===null||B||n5(fx(c.ownerDocument),a.type,c),ly(i,a,n),s&&r===null&&o&4&&s0(a),e0(a,a.return);break;case 12:ly(i,a,n);break;case 31:ly(i,a,n),s&&o&4&&Cv(i,a);break;case 13:ly(i,a,n),s&&o&4&&wv(i,a);break;case 22:a.memoizedState===null&&ly(i,a,n),e0(a,a.return);break;case 30:ly(i,a,n),e0(a,a.return);break;case 7:e0(a,a.return);default:ly(i,a,n)}t=t.sibling}}function uy(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&fd(n))}function dy(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==e&&(t.refCount++,e!=null&&fd(e))}function fy(e,t,n,r){var i=(n&335544064)===n;if(t.subtreeFlags&(i?10262:10256))for(t=t.child;t!==null;)py(e,t,n,r),t=t.sibling;else i&&rv(t)}function py(e,t,n,r){var i=(n&335544064)===n;i&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&nv(t);var a=t.flags;switch(t.tag){case 0:case 11:case 15:fy(e,t,n,r),a&2048&&C1(9,t);break;case 1:fy(e,t,n,r);break;case 3:fy(e,t,n,r),i&&fv&&(e=e.containerInfo,(e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e).style.viewTransitionName===`root`&&(e.style.viewTransitionName=``),(e=e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===`none`&&(e.style.viewTransitionName=``)),a&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==a&&(t.refCount++,a!=null&&fd(a)));break;case 12:if(a&2048){fy(e,t,n,r),a=t.stateNode;try{var o=t.memoizedProps,s=o.id,c=o.onPostCommit;typeof c==`function`&&c(s,t.alternate===null?`mount`:`update`,a.passiveEffectDuration,-0)}catch(e){Z(t,t.return,e)}}else fy(e,t,n,r);break;case 31:case 13:fy(e,t,n,r);break;case 23:break;case 22:o=t.stateNode,s=t.alternate,t.memoizedState===null?(i&&s!==null&&s.memoizedState!==null&&nv(t),o._visibility&2?fy(e,t,n,r):(o._visibility|=2,my(e,t,n,r,!!(t.subtreeFlags&10256)||!1))):(i&&s!==null&&s.memoizedState===null&&nv(s),o._visibility&2?fy(e,t,n,r):hy(e,t)),a&2048&&uy(s,t);break;case 24:fy(e,t,n,r),a&2048&&dy(t.alternate,t);break;case 30:i&&(a=t.alternate)!==null&&(S0(a.child,!0),S0(t.child,!0)),fy(e,t,n,r);break;default:fy(e,t,n,r)}}function my(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:my(a,o,s,c,i),C1(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,my(a,o,s,c,i)):u._visibility&2?my(a,o,s,c,i):hy(a,o),i&&l&2048&&uy(o.alternate,o);break;case 24:my(a,o,s,c,i),i&&l&2048&&dy(o.alternate,o);break;default:my(a,o,s,c,i)}t=t.sibling}}function hy(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:hy(n,r),i&2048&&uy(r.alternate,r);break;case 24:hy(n,r),i&2048&&dy(r.alternate,r);break;default:hy(n,r)}t=t.sibling}}var gy=8192;function _y(e,t,n){if(e.subtreeFlags&gy)for(e=e.child;e!==null;)vy(e,t,n),e=e.sibling}function vy(e,t,n){switch(e.tag){case 26:_y(e,t,n),e.flags&gy&&(e.memoizedState===null?(e=e.stateNode,(t&335544128)===t&&s5(n,e)):c5(n,ty,e.memoizedState,e.memoizedProps));break;case 5:_y(e,t,n),e.flags&gy&&(e=e.stateNode,(t&335544128)===t&&s5(n,e));break;case 3:case 4:var r=ty;ty=fx(e.stateNode.containerInfo),_y(e,t,n),ty=r;break;case 22:e.memoizedState===null&&((r=e.alternate)!==null&&r.memoizedState!==null?(r=gy,gy=16777216,_y(e,t,n),gy=r):_y(e,t,n));break;case 30:if((e.flags&gy)!==0&&(r=e.memoizedProps.name)!=null&&r!==`auto`){var i=e.stateNode;i.paired=null,h0===null&&(h0=new Map),h0.set(r,i)}_y(e,t,n);break;default:_y(e,t,n)}}function yy(e){var t=e.alternate;if(t!==null&&(e=t.child)!==null){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function by(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];H=r,Cy(r,e)}yy(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)xy(e),e=e.sibling}function xy(e){switch(e.tag){case 0:case 11:case 15:by(e),e.flags&2048&&w1(9,e,e.return);break;case 3:case 12:by(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,Sy(e)):by(e);break;default:by(e)}}function Sy(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];H=r,Cy(r,e)}yy(e)}for(e=e.child;e!==null;){switch((t=e).tag){case 0:case 11:case 15:w1(8,t,t.return),Sy(t);break;case 22:(n=t.stateNode)._visibility&2&&(n._visibility&=-3,Sy(t));break;default:Sy(t)}e=e.sibling}}function Cy(e,t){for(;H!==null;){var n=H;switch(n.tag){case 0:case 11:case 15:w1(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:fd(n.memoizedState.cache)}if((r=n.child)!==null)r.return=n,H=r;else for(n=e;H!==null;){r=H;var i=r.sibling,a=r.return;if(yv(r),r===n){H=null;break}if(i!==null){i.return=a,H=i;break}H=a}}}var wy={getCacheForType:function(e){var t=ad(M),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return ad(M).controller.signal}},Ty=typeof WeakMap==`function`?WeakMap:Map,W=0,G=null,K=null,q=0,J=0,Ey=null,e2=!1,t2=!1,n2=!1,r2=0,Y=0,i2=0,a2=0,o2=0,s2=0,c2=0,l2=null,u2=null,d2=!1,f2=0,p2=0,m2=1/0,h2=null,g2=null,X=0,_2=null,v2=null,y2=0,b2=0,x2=null,S2=null,C2=null,w2=null,T2=null,E2=0,e4=null;function t4(){return W&2&&q!==0?q&-q:T.T===null?tr():t6()}function n4(){if(s2===0){if(!(q&536870912)||j){var e=fn;!((fn<<=1)&3932160)&&(fn=262144),s2=e}else s2=536870912}return(e=lp.current)!==null&&(e.flags|=32),s2}function r4(e,t){if(t!=null){var n=e.stateNode,r=n.ref;r===null&&(r=n.ref=e8(Tc(e.memoizedProps,n))),w2===null&&(w2=[]),w2.push(t.bind(null,r))}}function i4(e,t,n){(e===G&&(J===2||J===9)||e.cancelPendingCommit!==null)&&(d4(e,0),c4(e,q,s2,!1)),xn(e,n),W&2&&e===G||(e===G&&(!(W&2)&&(a2|=n),Y===4&&c4(e,q,s2,!1)),x3(e))}function a4(e,t,n){if(W&6)throw Error(s(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||gn(e,t),i=r?y4(e,t):_4(e,t,!0),a=r;do{if(i===0){t2&&!r&&c4(e,t,0,!1);break}if(n=e.current.alternate,a&&!s4(n))i=_4(e,t,!1),a=!1;else{if(i===2){if(a=t,e.errorRecoveryDisabledLanes&a)var o=0;else o=e.pendingLanes&-536870913,o=o===0?o&536870912?536870912:0:o;if(o!==0){t=o;e:{var c=e;i=l2;var l=c.current.memoizedState.isDehydrated;if(l&&(d4(c,o).flags|=256),(o=_4(c,o,!1))!==2&&o!==6){if(n2&&!l){c.errorRecoveryDisabledLanes|=a,a2|=a,i=4;break e}a=u2,u2=i,a!==null&&(u2===null?u2=a:u2.push.apply(u2,a))}i=o}if(a=!1,i!==2)continue}}if(i===1){d4(e,0),c4(e,t,0,!0);break}e:{switch(r=e,a=i){case 0:case 1:throw Error(s(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:c4(r,t,s2,!e2);break e;case 2:u2=null;break;case 3:case 5:break;default:throw Error(s(329))}if((t&62914560)===t&&(i=f2+300-St(),10<i)){if(c4(r,t,s2,!e2),hn(r,0,!0)!==0)break e;y2=t,r.timeoutHandle=lb(o4.bind(null,r,n,u2,h2,d2,t,s2,a2,c2,e2,a,`Throttled`,-0,0),i);break e}o4(r,n,u2,h2,d2,t,s2,a2,c2,e2,a,null,-0,0)}break}}while(1);x3(e)}function o4(e,t,n,r,i,a,o,s,c,l,u,d,f,p){e.timeoutHandle=-1;var m=t.subtreeFlags,h=(a&335544064)===a;d=null,(h||m&8192||(m&16785408)==16785408)&&(d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Ei},h0=null,vy(t,a,d),h&&(m=d,h=e.containerInfo,(h=(h.nodeType===9?h:h.ownerDocument).__reactViewTransition)!=null&&(m.count++,m.waitingForViewTransition=!0,m=f5.bind(m),h.finished.then(m,m))),m=(a&62914560)===a?f2-St():(a&4194048)===a?p2-St():0,(m=u5(d,m))!==null)?(y2=a,e.cancelPendingCommit=m(E4.bind(null,e,t,a,n,r,i,o,s,c,l,u,d,null,f,p)),c4(e,a,o,!l)):E4(e,t,a,n,r,i,o,s,c,l,u,d)}function s4(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue)!==null&&(n=n.stores)!==null)for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!Ss(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function c4(e,t,n,r){t=_n(e,t),t&=~o2,t&=~a2,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-cn(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&Cn(e,n,t)}function l4(){return W&6?!0:(S3(0,!1),!1)}function u4(){if(K!==null){if(J===0)var e=K.return;else e=K,wu=Cu=null,cm(e),df=null,ff=0,e=K;for(;e!==null;)S1(e.alternate,e),e=e.return;K=null}}function d4(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,ub(n)),(n=e.cancelPendingCommit)!==null&&(e.cancelPendingCommit=null,n()),y2=0,u4(),G=e,K=n=hl(e.current,null),q=t,J=0,Ey=null,e2=!1,t2=gn(e,t),n2=!1,c2=s2=o2=a2=i2=Y=0,u2=l2=null,d2=!1,r2=_n(e,t),al(),n}function f4(e,t){N=null,T.H=_g,t===ef||t===nf?(t=lf(),J=3):t===tf?(t=lf(),J=4):J=t===c_?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,Ey=t,K===null&&(Y=1,n_(e,Cl(t,e.current)))}function p4(){var e=lp.current;return e===null?!0:(q&4194048)===q?up===null:(q&62914560)===q||q&536870912?e===up:!1}function m4(){var e=T.H;return T.H=_g,e===null?_g:e}function h4(){var e=T.A;return T.A=wy,e}function g4(){Y=4,e2||(q&4194048)!==q&&lp.current!==null||(t2=!0),!(i2&0x7ffffff)&&!(a2&0x7ffffff)||G===null||c4(G,q,s2,!1)}function _4(e,t,n){var r=W;W|=2;var i=m4(),a=h4();(G!==e||q!==t)&&(h2=null,d4(e,t)),t=!1;var o=Y;e:do try{if(J!==0&&K!==null){var s=K,c=Ey;switch(J){case 8:u4(),o=6;break e;case 3:case 2:case 9:case 6:lp.current===null&&(t=!0);var l=J;if(J=0,Ey=null,C4(e,s,c,l),n&&t2){o=0;break e}break;default:l=J,J=0,Ey=null,C4(e,s,c,l)}}v4(),o=Y;break}catch(t){f4(e,t)}while(1);return t&&e.shellSuspendCounter++,wu=Cu=null,W=r,T.H=i,T.A=a,K===null&&(G=null,q=0,al()),o}function v4(){for(;K!==null;)x4(K)}function y4(e,t){var n=W;W|=2;var r=m4(),i=h4();G!==e||q!==t?(h2=null,m2=St()+500,d4(e,t)):t2=gn(e,t);e:do try{if(J!==0&&K!==null){t=K;var a=Ey;t:switch(J){case 1:J=0,Ey=null,C4(e,t,a,1);break;case 2:case 9:if(af(a)){J=0,Ey=null,S4(t);break}t=function(){J!==2&&J!==9||G!==e||(J=7),x3(e)},a.then(t,t);break e;case 3:J=7;break e;case 4:J=5;break e;case 7:af(a)?(J=0,Ey=null,S4(t)):(J=0,Ey=null,C4(e,t,a,7));break;case 5:var o=null;switch(K.tag){case 26:o=K.memoizedState;case 5:case 27:var c=K;if(o?a5(o):c.stateNode.complete){J=0,Ey=null;var l=c.sibling;if(l!==null)K=l;else{var u=c.return;u===null?K=null:(K=u,w4(u))}break t}}J=0,Ey=null,C4(e,t,a,5);break;case 6:J=0,Ey=null,C4(e,t,a,6);break;case 8:u4(),Y=6;break e;default:throw Error(s(462))}}b4();break}catch(t){f4(e,t)}while(1);return wu=Cu=null,T.H=r,T.A=i,W=n,K===null?(G=null,q=0,al(),Y):0}function b4(){for(;K!==null&&!bt();)x4(K)}function x4(e){var t=m1(e.alternate,e,r2);e.memoizedProps=e.pendingProps,t===null?w4(e):K=t}function S4(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=x_(n,t,t.pendingProps,t.type,void 0,q);break;case 11:t=x_(n,t,t.pendingProps,t.type.render,t.ref,q);break;case 5:cm(t);var r=t;r===du&&(j?(_u(r),r.tag===5&&r.stateNode!=null&&(A=r.stateNode)):(_u(r),j=!0));default:S1(n,t),t=K=gl(t,r2),t=m1(n,t,r2)}e.memoizedProps=e.pendingProps,t===null?w4(e):K=t}function C4(e,t,n,r){wu=Cu=null,cm(t),df=null,ff=0;var i=t.return;try{if(s_(e,i,t,n,q)){Y=1,n_(e,Cl(n,e.current)),K=null;return}}catch(t){if(i!==null)throw K=i,t;Y=1,n_(e,Cl(n,e.current)),K=null;return}t.flags&32768?(j||r===1?e=!0:t2||q&536870912?e=!1:(e2=e=!0,(r===2||r===9||r===3||r===6)&&(r=lp.current)!==null&&r.tag===13&&(r.flags|=16384)),T4(t,e)):w4(t)}function w4(e){var t=e;do{if(t.flags&32768){T4(t,e2);return}e=t.return;var n=b1(t.alternate,t,r2);if(n!==null){K=n;return}if((t=t.sibling)!==null){K=t;return}K=t=e}while(t!==null);Y===0&&(Y=5)}function T4(e,t){do{var n=x1(e.alternate,e);if(n!==null){n.flags&=32767,K=n;return}if((n=e.return)!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling)!==null){K=e;return}K=e=n}while(e!==null);Y=6,K=null}function E4(e,t,n,r,i,a,o,c,l,u,d,f){e.cancelPendingCommit=null;do s3();while(X!==0);if(W&6)throw Error(s(327));if(t!==null){if(t===e.current)throw Error(s(177));e===G&&(K=G=null,q=0),v2=t,_2=e,y2=n,x2=i,S2=r,e3(e,t,n,o,c,l,f)}}function e3(e,t,n,r,i,a,o){var s=t.lanes|t.childLanes;if(b2=s,s|=il,Sn(e,n,s,r,i,a),w2=null,(n&335544064)===n?(T2=function(e){var t=e.transitionTypes;return e.transitionTypes=null,t}(e),r=10262):(T2=null,r=10256),(t.subtreeFlags&r)!==0||(t.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,function(e,t){return vt(e,t)}(Et,function(){return c3(),null})):(e.callbackNode=null,e.callbackPriority=0),m0=!1,r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=T.T,T.T=null,i=E.p,E.p=2,a=W,W|=4;try{pv(e,t,n)}finally{W=a,E.p=i,T.T=r}}X=1,m0?C2=Tb(o,e.containerInfo,T2,r3,i3,n3,a3,c3,t3,null,null):(r3(),i3(),a3())}function t3(e){X!==0&&(0,_2.onRecoverableError)(e,{componentStack:null})}function n3(){X===3&&(X=0,oy(v2,_2),X=4)}function r3(){if(X===1){X=0;var e=_2,t=v2,n=y2,r=!!(t.flags&13878);if(t.subtreeFlags&13878||r){r=T.T,T.T=null;var i=E.p;E.p=2;var a=W;W|=4;try{uv=dv=!1,ny(t,e,n),n=nb;var o=tc(e.containerInfo),s=n.focusedElem,c=n.selectionRange;if(o!==s&&s&&s.ownerDocument&&ec(s.ownerDocument.documentElement,s)){if(c!==null&&nc(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=Es(s,h),v=Es(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}T5=!!tb,nb=tb=null}finally{W=a,E.p=i,T.T=r}}e.current=t,X=2}}function i3(){if(X===2){X=0;var e=_2,t=v2,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=T.T,T.T=null;var r=E.p;E.p=2;var i=W;W|=4;try{hv(e,t.alternate,t)}finally{W=i,E.p=r,T.T=n}}X=3}}function a3(){if(X===4||X===3){X=0;var e=C2;C2=null,xt();var t=_2,n=v2,r=y2,i=S2,a=(r&335544064)===r?10262:10256;if((n.subtreeFlags&a)!==0||(n.flags&a)!==0?X=5:(X=0,v2=_2=null,o3(t,t.pendingLanes)),(a=t.pendingLanes)===0&&(g2=null),er(r),n=n.stateNode,on&&typeof on.onCommitFiberRoot==`function`)try{on.onCommitFiberRoot(an,n,void 0,(n.current.flags&128)==128)}catch{}if(i!==null){n=T.T,a=E.p,E.p=2,T.T=null;try{for(var o=t.onRecoverableError,s=0;s<i.length;s++){var c=i[s];o(c.value,{componentStack:c.stack})}}finally{T.T=n,E.p=a}}if(i=w2,o=T2,T2=null,i!==null&&(w2=null,o===null&&(o=[]),e!==null))for(c=0;c<i.length;c++)(n=(0,i[c])(o))!==void 0&&e.finished.finally(n);y2&3&&s3(),x3(t),a=t.pendingLanes,r&261930&&a&42?t===e4?E2++:(E2=0,e4=t):(E2=0,e4=null),S3(0,!1)}}function o3(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache)!=null&&(e.pooledCache=null,fd(t))}function s3(){return C2!==null&&(C2.skipTransition(),C2=null),r3(),i3(),a3(),c3()}function c3(){if(X!==5)return!1;var e=_2,t=b2;b2=0;var n=er(y2),r=T.T,i=E.p;try{E.p=32>n?32:n,T.T=null,n=x2,x2=null;var a=_2,o=y2;if(X=0,v2=_2=null,y2=0,W&6)throw Error(s(331));var c=W;if(W|=4,xy(a.current),py(a,a.current,o,n),W=c,S3(0,!1),on&&typeof on.onPostCommitFiberRoot==`function`)try{on.onPostCommitFiberRoot(an,a)}catch{}return!0}finally{E.p=i,T.T=r,o3(e,t)}}function l3(e,t,n){t=Cl(n,t),t=i_(e.stateNode,t,2),(e=Cf(e,t,2))!==null&&(xn(e,2),x3(e))}function Z(e,t,n){if(e.tag===3)l3(e,e,n);else for(;t!==null;){if(t.tag===3){l3(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(g2===null||!g2.has(r))){e=Cl(n,e),n=a_(2),(r=Cf(t,n,2))!==null&&(o_(n,r,t,e),xn(r,2),x3(r));break}}t=t.return}}function u3(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Ty;var i=new Set;r.set(t,i)}else(i=r.get(t))===void 0&&(i=new Set,r.set(t,i));i.has(n)||(n2=!0,i.add(n),e=d3.bind(null,e,t,n),t.then(e,e))}function d3(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,G===e&&(q&n)===n&&(Y===4||Y===3&&(q&62914560)===q&&300>St()-f2?W&2?o2|=n:d4(e,0):o2|=n,c2===q&&(c2=0)),x3(e)}function f3(e,t){t===0&&(t=yn()),(e=cl(e,t))!==null&&(xn(e,t),x3(e))}function p3(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),f3(e,n)}function m3(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(n=i.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(t),f3(e,n)}var h3=null,g3=null,_3=!1,v3=!1,y3=!1,b3=0;function x3(e){e!==g3&&e.next===null&&(g3===null?h3=g3=e:g3=g3.next=e),v3=!0,_3||(_3=!0,pb(function(){W&6?vt(wt,C3):w3()}))}function S3(e,t){if(!y3&&v3){y3=!0;do for(var n=!1,r=h3;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-cn(42|e)+1)-1,a&=i&~(o&~s),a=a&0xc000095?a&0xc000095|1:a?a|2:0}a!==0&&(n=!0,e6(r,a))}else a=q,!((a=hn(r,r===G?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1))&3)||gn(r,a)||(n=!0,e6(r,a))}r=r.next}while(n);y3=!1}}function C3(){w3()}function w3(){v3=_3=!1;var e=0;b3!==0&&function(){var e=window.event;return e&&e.type===`popstate`?e!==cb&&(cb=e,!0):(cb=null,!1)}()&&(e=b3);for(var t=St(),n=null,r=h3;r!==null;){var i=r.next,a=T3(r,t);a===0?(r.next=null,n===null?h3=i:n.next=i,i===null&&(g3=n)):(n=r,(e!==0||a&3)&&(v3=!0)),r=i}X!==0&&X!==5||S3(e,!1),b3!==0&&(b3=0)}function T3(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-cn(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=vn(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=G,n=q,n=hn(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(J===2||J===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&yt(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||gn(e,n)){if((t=n&-n)===e.callbackPriority)return t;switch(r!==null&&yt(r),er(n)){case 2:case 8:n=Tt;break;case 32:n=Et;break;case 268435456:n=tn;break;default:n=Et}return r=E3.bind(null,e),n=vt(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&yt(r),e.callbackPriority=2,e.callbackNode=null,2}function E3(e,t){if(X!==0&&X!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(s3()&&e.callbackNode!==n)return null;var r=q;return(r=hn(e,e===G?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1))===0?null:(a4(e,r,t),T3(e,St()),e.callbackNode!=null&&e.callbackNode===n?E3.bind(null,e):null)}function e6(e,t){if(s3())return null;a4(e,t,!0)}function t6(){if(b3===0){var e=_d;e===0&&(e=dn,!((dn<<=1)&261888)&&(dn=256)),b3=e}return b3}function n6(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:Ti(e)}function r6(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=n6((i[ar]||null).action),o=r.submitter;o&&(t=(t=o[ar]||null)?n6(t.formAction):o.getAttribute(`formAction`))!==null&&(a=t,o=null);var s=new ba(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(b3!==0){var e=new FormData(i,o);rg(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=new FormData(i,o),rg(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var i6=0;i6<Sc.length;i6++){var a6=Sc[i6];Cc(a6.toLowerCase(),`on`+(a6[0].toUpperCase()+a6.slice(1)))}Cc(mc,`onAnimationEnd`),Cc(hc,`onAnimationIteration`),Cc(gc,`onAnimationStart`),Cc(`dblclick`,`onDoubleClick`),Cc(`focusin`,`onFocus`),Cc(`focusout`,`onBlur`),Cc(_c,`onTransitionRun`),Cc(vc,`onTransitionStart`),Cc(yc,`onTransitionCancel`),Cc(bc,`onTransitionEnd`),Cr(`onMouseEnter`,[`mouseout`,`mouseover`]),Cr(`onMouseLeave`,[`mouseout`,`mouseover`]),Cr(`onPointerEnter`,[`pointerout`,`pointerover`]),Cr(`onPointerLeave`,[`pointerout`,`pointerover`]),Sr(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),Sr(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),Sr(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),Sr(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),Sr(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),Sr(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var o6=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),s6=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(o6));function c6(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){tl(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){tl(e)}i.currentTarget=null,a=c}}}}function Q(e,t){var n=t[sr];n===void 0&&(n=t[sr]=new Set);var r=e+`__bubble`;n.has(r)||(f6(t,e,2,!1),n.add(r))}function l6(e,t,n){var r=0;t&&(r|=4),f6(n,e,r,t)}var u6=`_reactListening`+Math.random().toString(36).slice(2);function d6(e){if(!e[u6]){e[u6]=!0,br.forEach(function(t){t!==`selectionchange`&&(s6.has(t)||l6(t,!1,e),l6(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[u6]||(t[u6]=!0,l6(`selectionchange`,!1,t))}}function f6(e,t,n,r){switch(a7(t)){case 2:var i=E5;break;case 8:i=e7;break;default:i=t7}n=i.bind(null,t,n,e),i=void 0,!la||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function p6(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var s=r.stateNode.containerInfo;if(s===i)break;if(o===4)for(o=r.return;o!==null;){var l=o.tag;if((l===3||l===4)&&o.stateNode.containerInfo===i)return;o=o.return}for(;s!==null;){if((o=mr(s))===null)return;if((l=o.tag)===5||l===6||l===26||l===27){r=a=o;continue e}s=s.parentNode}}r=r.return}oa(function(){var r=a,i=ta(n),o=[];e:{var s=xc.get(e);if(s!==void 0){var l=ba,u=e;switch(e){case`keypress`:if(ha(n)===0)break e;case`keydown`:case`keyup`:l=fo;break;case`focusin`:u=`focus`,l=no;break;case`focusout`:u=`blur`,l=no;break;case`beforeblur`:case`afterblur`:l=no;break;case`click`:if(n.button===2)break e;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=eo;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=to;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=ho;break;case mc:case hc:case gc:l=ro;break;case bc:l=go;break;case`scroll`:case`scrollend`:l=Sa;break;case`wheel`:l=_o;break;case`copy`:case`cut`:case`paste`:l=io;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=po;break;case`submit`:l=mo;break;case`toggle`:case`beforetoggle`:l=vo}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?s===null?null:s+`Capture`:s;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,(g=g.tag)!==5&&g!==26&&g!==27||h===null||p===null||(g=sa(m,p))!=null&&d.push(m6(m,g,h)),f)break;m=m.return}0<d.length&&(s=new l(s,u,null,n,i),o.push({event:s,listeners:d}))}}if(!(t&7)){e:{if(l=e===`mouseover`||e===`pointerover`,s=e===`mouseout`||e===`pointerout`,l&&n!==ea&&(u=n.relatedTarget||n.fromElement)&&(mr(u)||u[or]))break e;(s||l)&&(u=i.window===i?i:(l=i.ownerDocument)?l.defaultView||l.parentWindow:window,s?(l=n.relatedTarget||n.toElement,s=r,(l=l?mr(l):null)!==null&&(f=c(l),d=l.tag,l!==f||d!==5&&d!==27&&d!==6)&&(l=null)):(s=null,l=r),s!==l&&(d=eo,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=po,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=s==null?u:gr(s),h=l==null?u:gr(l),u=new d(g,m+`leave`,s,n,i),u.target=f,u.relatedTarget=h,g=null,mr(i)===r&&(d=new d(p,m+`enter`,l,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,d=s&&l?re(s,l,g6):null,s!==null&&_6(o,u,s,d,!1),l!==null&&f!==null&&_6(o,f,l,d,!0)))}e:{if(s=r?gr(r):window,(l=s.nodeName&&s.nodeName.toLowerCase())===`select`||l===`input`&&s.type===`file`)var _=ds;else if(as(s)){if(fs)_=xs;else{_=ys;var v=vs}}else!(l=s.nodeName)||l.toLowerCase()!==`input`||s.type!==`checkbox`&&s.type!==`radio`?r&&Si(r.elementType)&&(_=ds):_=bs;if(_&&=_(e,r)){os(o,_,n,i);break e}v&&v(e,s,r)}switch(v=r?gr(r):window,e){case`focusin`:(as(v)||v.contentEditable===`true`)&&(ic=v,ac=r,oc=null);break;case`focusout`:oc=ac=ic=null;break;case`mousedown`:sc=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:sc=!1,cc(o,n,i);break;case`selectionchange`:if(rc)break;case`keydown`:case`keyup`:cc(o,n,i)}var y;if(bo)e:{switch(e){case`compositionstart`:var b=`onCompositionStart`;break e;case`compositionend`:b=`onCompositionEnd`;break e;case`compositionupdate`:b=`onCompositionUpdate`;break e}b=void 0}else ts?Eo(e,n)&&(b=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(b=`onCompositionStart`);b&&(Co&&n.locale!==`ko`&&(ts||b!==`onCompositionStart`?b===`onCompositionEnd`&&ts&&(y=ma()):(da=i,fa=`value`in da?da.value:da.textContent,ts=!0)),v=h6(r,b),0<v.length&&(b=new ao(b,e,null,n,i),o.push({event:b,listeners:v}),(y||(y=es(n))!==null)&&(b.data=y))),(y=So?ns(e,n):rs(e,n))&&(b=h6(r,`onBeforeInput`),0<b.length&&(v=new ao(`onBeforeInput`,`beforeinput`,null,n,i),o.push({event:v,listeners:b}),v.data=y)),r6(o,e,r,n,i)}c6(o,t)})}function m6(e,t,n){return{instance:e,listener:t,currentTarget:n}}function h6(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if((i=i.tag)!==5&&i!==26&&i!==27||a===null||((i=sa(e,n))!=null&&r.unshift(m6(e,i,a)),(i=sa(e,t))!=null&&r.push(m6(e,i,a))),e.tag===3)return r;e=e.return}return[]}function g6(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function _6(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=sa(n,a))!=null&&o.unshift(m6(n,l,c)):i||(l=sa(n,a))!=null&&o.push(m6(n,l,c))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var v6=/\r\n?/g,y6=/\u0000|\uFFFD/g;function b6(e){return(typeof e==`string`?e:``+e).replace(v6,`
`).replace(y6,``)}function x6(e,t){return t=b6(t),b6(e)===t}function $(e,t,n,r,i,a){switch(n){case`children`:if(typeof r==`string`)t===`body`||t===`textarea`&&r===``||vi(e,r);else if(typeof r==`number`||typeof r==`bigint`)t!==`body`&&vi(e,``+r);else return;break;case`className`:ri(e,`class`,r);break;case`tabIndex`:ri(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:ri(e,n,r);break;case`style`:xi(e,r,a);return;case`data`:if(t!==`object`){ri(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=Ti(r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof a==`function`&&(n===`formAction`?(t!==`input`&&$(e,t,`name`,i.name,i,null),$(e,t,`formEncType`,i.formEncType,i,null),$(e,t,`formMethod`,i.formMethod,i,null),$(e,t,`formTarget`,i.formTarget,i,null)):($(e,t,`encType`,i.encType,i,null),$(e,t,`method`,i.method,i,null),$(e,t,`target`,i.target,i,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=Ti(r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=Ei);return;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=Ti(r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`credentialless`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:Q(`beforetoggle`,e),Q(`toggle`,e),ni(e,`popover`,r);break;case`xlinkActuate`:ii(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:ii(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:ii(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:ii(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:ii(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:ii(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:ii(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:ii(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:ii(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:ni(e,`is`,r);break;case`innerText`:case`textContent`:return;default:if(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)n=Ci.get(n)||n,ni(e,n,r);else return}k=!0}function S6(e,t,n,r,i,a){switch(n){case`style`:xi(e,r,a);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`children`:if(typeof r==`string`)vi(e,r);else if(typeof r==`number`||typeof r==`bigint`)vi(e,``+r);else return;break;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`onClick`:r!=null&&(e.onclick=Ei);return;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:case`innerText`:case`textContent`:return;default:if(!xr.hasOwnProperty(n))e:{if(n[0]===`o`&&n[1]===`n`&&(i=n.endsWith(`Capture`),a=n.slice(2,i?n.length-7:void 0),t=e[ar]||null,typeof(t=t==null?null:t[n])==`function`&&e.removeEventListener(a,t,i),typeof r==`function`)){typeof t!=`function`&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(a,r,i);break e}k=!0,n in e?e[n]=r:!0===r?e.setAttribute(n,``):ni(e,n,r)}return}k=!0}function C6(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:Q(`error`,e),Q(`load`,e);var r=!1,i=!1,a;for(a in n)if(n.hasOwnProperty(a)){var o=n[a];if(o!=null)switch(a){case`src`:r=!0;break;case`srcSet`:i=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:$(e,t,a,o,n,null)}}i&&$(e,t,`srcSet`,n.srcSet,n,null),r&&$(e,t,`src`,n.src,n,null);return;case`input`:Q(`invalid`,e);var c=a=o=i=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:i=d;break;case`type`:o=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:a=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(s(137,t));break;default:$(e,t,r,d,n,null)}}pi(e,a,c,l,u,o,i,!1);return;case`select`:for(i in Q(`invalid`,e),r=o=a=null,n)if(n.hasOwnProperty(i)&&(c=n[i])!=null)switch(i){case`value`:a=c;break;case`defaultValue`:o=c;break;case`multiple`:r=c;default:$(e,t,i,c,n,null)}t=a,n=o,e.multiple=!!r,t==null?n!=null&&hi(e,!!r,n,!0):hi(e,!!r,t,!1);return;case`textarea`:for(o in Q(`invalid`,e),a=i=r=null,n)if(n.hasOwnProperty(o)&&(c=n[o])!=null)switch(o){case`value`:r=c;break;case`defaultValue`:i=c;break;case`children`:a=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(s(91));break;default:$(e,t,o,c,n,null)}_i(e,r,i,a);return;case`option`:for(l in n)n.hasOwnProperty(l)&&(r=n[l])!=null&&(l===`selected`?e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`:$(e,t,l,r,n,null));return;case`dialog`:Q(`beforetoggle`,e),Q(`toggle`,e),Q(`cancel`,e),Q(`close`,e);break;case`iframe`:case`object`:Q(`load`,e);break;case`video`:case`audio`:for(r=0;r<o6.length;r++)Q(o6[r],e);break;case`image`:Q(`error`,e),Q(`load`,e);break;case`details`:Q(`toggle`,e);break;case`embed`:case`source`:case`link`:Q(`error`,e),Q(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u])!=null)switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:$(e,t,u,r,n,null)}return;default:if(Si(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d])!==void 0&&S6(e,t,d,r,n,void 0);return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c])!=null&&$(e,t,c,r,n,null)}var w6={};function T6(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var i=null,a=null,o=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||$(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:m!==f&&(k=!0),a=m;break;case`name`:m!==f&&(k=!0),i=m;break;case`checked`:m!==f&&(k=!0),u=m;break;case`defaultChecked`:m!==f&&(k=!0),d=m;break;case`value`:m!==f&&(k=!0),o=m;break;case`defaultValue`:m!==f&&(k=!0),c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(s(137,t));break;default:m!==f&&$(e,t,p,m,r,f)}}fi(e,o,c,l,u,d,a,i);return;case`select`:for(a in m=o=c=p=null,n)if(l=n[a],n.hasOwnProperty(a)&&l!=null)switch(a){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(a)||$(e,t,a,null,r,l)}for(i in r)if(a=r[i],l=n[i],r.hasOwnProperty(i)&&(a!=null||l!=null))switch(i){case`value`:a!==l&&(k=!0),p=a;break;case`defaultValue`:a!==l&&(k=!0),c=a;break;case`multiple`:a!==l&&(k=!0),o=a;default:a!==l&&$(e,t,i,a,r,l)}t=c,n=o,r=m,p==null?!!r!=!!n&&(t==null?hi(e,!!n,n?[]:``,!1):hi(e,!!n,t,!0)):hi(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(i=n[c],n.hasOwnProperty(c)&&i!=null&&!r.hasOwnProperty(c))switch(c){case`value`:case`children`:break;default:$(e,t,c,null,r,i)}for(o in r)if(i=r[o],a=n[o],r.hasOwnProperty(o)&&(i!=null||a!=null))switch(o){case`value`:i!==a&&(k=!0),p=i;break;case`defaultValue`:i!==a&&(k=!0),m=i;break;case`children`:break;case`dangerouslySetInnerHTML`:if(i!=null)throw Error(s(91));break;default:i!==a&&$(e,t,o,i,r,a)}gi(e,p,m);return;case`option`:for(var h in n)p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h)&&(h===`selected`?e.selected=!1:$(e,t,h,null,r,p));for(l in r)p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null)&&(l===`selected`?(p!==m&&(k=!0),e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`):$(e,t,l,p,r,m));return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&$(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(s(137,t));break;default:$(e,t,u,p,r,m)}return;default:if(Si(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&S6(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||S6(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&$(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||$(e,t,f,p,r,m)}function E6(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function eb(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&E6(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&E6(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&typeof(e=navigator.connection.downlink)==`number`?e:5}var tb=null,nb=null;function rb(e){return e.nodeType===9?e:e.ownerDocument}function ib(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function ab(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function ob(e,t,n,r){return n=rb(n).createElement(e),n[ir]=r,n[ar]=t,C6(n,e,t),vr(n),n}function sb(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var cb=null,lb=typeof setTimeout==`function`?setTimeout:void 0,ub=typeof clearTimeout==`function`?clearTimeout:void 0,db=typeof Promise==`function`?Promise:void 0,fb=typeof requestAnimationFrame==`function`?requestAnimationFrame:lb,pb=typeof queueMicrotask==`function`?queueMicrotask:db===void 0?lb:function(e){return db.resolve(null).then(e).catch(mb)};function mb(e){setTimeout(function(){throw e})}function hb(e){return e===`head`}function gb(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if((n=i.data)===`/$`||n===`/&`){if(r===0){e.removeChild(i),w7(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)lx(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,lx(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[dr]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&lx(e.ownerDocument.body)}n=i}while(n);w7(t)}function _b(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if((n=r.data)===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function vb(e,t,n){if(t=CSS.escape(t)===t?t:`r-`+btoa(t).replace(/=/g,``),e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),(n=getComputedStyle(e)).display===`inline`){if((t=e.getClientRects()).length===1)var r=1;else for(var i=r=0;i<t.length;i++){var a=t[i];0<a.width&&0<a.height&&r++}r===1&&(e=e.style,e.display=t.length===1?`inline-block`:`block`,e.marginTop=`-`+n.paddingTop,e.marginBottom=`-`+n.paddingBottom)}}function yb(e,t){e=e.style,t=t.style;var n=t==null?null:t.hasOwnProperty(`viewTransitionName`)?t.viewTransitionName:t.hasOwnProperty(`view-transition-name`)?t[`view-transition-name`]:null;e.viewTransitionName=n==null||typeof n==`boolean`?``:(``+n).trim(),n=t==null?null:t.hasOwnProperty(`viewTransitionClass`)?t.viewTransitionClass:t.hasOwnProperty(`view-transition-class`)?t[`view-transition-class`]:null,e.viewTransitionClass=n==null||typeof n==`boolean`?``:(``+n).trim(),e.display===`inline-block`&&(t==null?e.display=e.margin=``:(n=t.display,e.display=n==null||typeof n==`boolean`?``:n,(n=t.margin)==null?(n=t.hasOwnProperty(`marginTop`)?t.marginTop:t[`margin-top`],e.marginTop=n==null||typeof n==`boolean`?``:n,t=t.hasOwnProperty(`marginBottom`)?t.marginBottom:t[`margin-bottom`],e.marginBottom=t==null||typeof t==`boolean`?``:t):e.margin=n))}function bb(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position===`absolute`||t.position===`fixed`,clip:t.clipPath!==`none`||t.overflow!==`visible`||t.filter!==`none`||t.mask!==`none`||t.mask!==`none`||t.borderRadius!==`0px`,view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function xb(e){return bb(e.getBoundingClientRect(),getComputedStyle(e),e)}function Sb(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return bb(t,n,e)}function Cb(e){return e.documentElement.clientHeight}function wb(e){this.addEventListener(`load`,e),this.addEventListener(`error`,e)}function Tb(e,t,n,r,i,a,o,s,c){var l=t.nodeType===9?t:t.ownerDocument;try{var u=l.startViewTransition({update:function(){var t=l.defaultView,n=t.navigation&&t.navigation.transition,o=l.fonts.status;r();var s=[];if(o===`loaded`&&(Cb(l),l.fonts.status===`loading`&&s.push(l.fonts.ready)),o=s.length,e!==null)for(var c=e.suspenseyImages,u=0,d=0;d<c.length;d++){var f=c[d];if(!f.complete){var p=f.getBoundingClientRect();if(0<p.bottom&&0<p.right&&p.top<t.innerHeight&&p.left<t.innerWidth){if((u+=o5(f))>l5){s.length=o;break}f=new Promise(wb.bind(f)),s.push(f)}}}if(0<s.length)return t=Promise.race([Promise.all(s),new Promise(function(e){return setTimeout(e,500)})]).then(i,i),(n?Promise.allSettled([n.finished,t]):t).then(a,a);if(i(),n)return n.finished.then(a,a);a()},types:n});l.__reactViewTransition=u;var d=[];return u.ready.then(function(){for(var e=l.documentElement.getAnimations({subtree:!0}),t=0;t<e.length;t++){var n=e[t],r=n.effect,i=r.pseudoElement;if(i!=null&&i.startsWith(`::view-transition`)){d.push(n),n=r.getKeyframes();for(var a=i=void 0,s=!0,c=0;c<n.length;c++){var u=n[c],f=u.width;if(i===void 0)i=f;else if(i!==f){s=!1;break}if(f=u.height,a===void 0)a=f;else if(a!==f){s=!1;break}delete u.width,delete u.height,u.transform===`none`&&delete u.transform}s&&i!==void 0&&a!==void 0&&(r.setKeyframes(n),(s=getComputedStyle(r.target,r.pseudoElement)).width!==i||s.height!==a)&&(s=n[0],s.width=i,s.height=a,s=n[n.length-1],s.width=i,s.height=a,r.setKeyframes(n))}}o()},function(e){l.__reactViewTransition===u&&(l.__reactViewTransition=null);try{if(typeof e==`object`&&e)switch(e.name){case`InvalidStateError`:(e.message===`View transition was skipped because document visibility state is hidden.`||e.message===`Skipping view transition because document visibility state has become hidden.`||e.message===`Skipping view transition because viewport size changed.`||e.message===`Transition was aborted because of invalid state`)&&(e=null)}e!==null&&c(e)}finally{r(),i(),o()}}),u.finished.finally(function(){for(var e=0;e<d.length;e++)d[e].cancel();l.__reactViewTransition===u&&(l.__reactViewTransition=null),s()}),u}catch{return r(),i(),o(),null}}function Eb(e,t){this._scope=document.documentElement,this._selector=`::view-transition-`+e+`(`+t+`)`}Eb.prototype.animate=function(e,t){return t=typeof t==`number`?{duration:t}:S({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},Eb.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),r=[],i=0;i<n.length;i++){var a=n[i].effect;a!==null&&a.target===e&&a.pseudoElement===t&&r.push(n[i])}return r},Eb.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function e8(e){return{name:e,group:new Eb(`group`,e),imagePair:new Eb(`image-pair`,e),old:new Eb(`old`,e),new:new Eb(`new`,e)}}function t8(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}t8.prototype.addEventListener=function(e,t,n){var r=null,i=null;if(!(n!=null&&typeof n!=`boolean`&&(r=n.signal||null)!==null&&r.aborted)){this._eventListeners===null&&(this._eventListeners=[]);var a=this._eventListeners;if(o8(a,e,t,n)===-1){var o=this,s=t;n!=null&&typeof n!=`boolean`&&!0===n.once&&(s=function(r){o.removeEventListener(e,t,n),typeof t==`function`?t.call(this,r):t.handleEvent(r)}),r!==null&&(i=o.removeEventListener.bind(o,e,t,n),r.addEventListener(`abort`,i,{once:!0}),i=r.removeEventListener.bind(r,`abort`,i)),r=i8(n),a.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:s,cleanup:i}),m(this._fragmentFiber.child,!1,n8,e,s,r)}this._eventListeners=a}};function n8(e,t,n,r){return y(e).addEventListener(t,n,r),!1}t8.prototype.removeEventListener=function(e,t,n){var r=this._eventListeners;if(r!==null&&(t=o8(r,e,t,n))!==-1){var i=r[t];n=i.attachedListener;var a=i.cleanup;i=i8(i.optionsOrUseCapture),m(this._fragmentFiber.child,!1,r8,e,n,i),r.splice(t,1),a!==null&&a()}};function r8(e,t,n,r){return y(e).removeEventListener(t,n,r),!1}function i8(e){return e!=null&&typeof e!=`boolean`&&(!0===e.once||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function a8(e){return e==null?`c=0`:typeof e==`boolean`?`c=`+(e?`1`:`0`):`c=`+(e.capture?`1`:`0`)}function o8(e,t,n,r){if(e.length===0)return-1;r=a8(r);for(var i=0;i<e.length;i++){var a=e[i];if(a.type===t&&a.listener===n&&a8(a.optionsOrUseCapture)===r)return i}return-1}t8.prototype.dispatchEvent=function(e){var t=h(this._fragmentFiber);if(t===null)return!0;t=y(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var r=t.nodeType===9?t.createComment(``):document.createTextNode(``);if(n)for(var i=0;i<n.length;i++){var a=n[i];r.addEventListener(a.type,a.attachedListener,i8(a.optionsOrUseCapture))}if(t.appendChild(r),e=r.dispatchEvent(e),n)for(i=0;i<n.length;i++)a=n[i],r.removeEventListener(a.type,a.attachedListener,i8(a.optionsOrUseCapture));return t.removeChild(r),e}return t.dispatchEvent(e)},t8.prototype.focus=function(e){m(this._fragmentFiber.child,!0,s8,e,void 0,void 0)};function s8(e,t){return e.tag!==6&&(e=y(e),ox(e,t))}t8.prototype.focusLast=function(e){var t=[];m(this._fragmentFiber.child,!0,c8,t,void 0,void 0);for(var n=t.length-1;0<=n&&!s8(t[n],e);n--);};function c8(e,t){return t.push(e),!1}t8.prototype.blur=function(){var e=h(this._fragmentFiber);e!==null&&(e=y(e),(e=rb(e).activeElement)!==null&&m(this._fragmentFiber.child,!1,l8,e,void 0,void 0))};function l8(e,t){return e.tag===6?!1:(e=y(e))===t||e.contains(t)?(t.blur(),!0):!1}t8.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),m(this._fragmentFiber.child,!1,u8,e,void 0,void 0)};function u8(e,t){return e.tag===6||(e=y(e),t.observe(e)),!1}t8.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),m(this._fragmentFiber.child,!1,d8,e,void 0,void 0);for(var n=t=0;n<f8.length;n++){var r=f8[n];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):f8[t++]=r}f8.length=t}};function d8(e,t){return e.tag===6||(e=y(e),t.unobserve(e)),!1}var f8=[],p8=!1;function m8(e,t,n){f8.push({fragmentInstance:e,observer:t,instance:n}),p8||(p8=!0,function(e){fb(function(){fb(function(t){return e(t)})})}(function(){p8=!1;var e=f8;f8=[];for(var t=0;t<e.length;t++){var n=e[t];n.observer.unobserve(n.instance)}}))}t8.prototype.getClientRects=function(){var e=[];return m(this._fragmentFiber.child,!1,h8,e,void 0,void 0),e};function h8(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=y(e),t.push.apply(t,e.getClientRects());return!1}t8.prototype.getRootNode=function(e){var t=h(this._fragmentFiber);return t===null?this:y(t).getRootNode(e)},t8.prototype.compareDocumentPosition=function(e){var t=h(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];m(this._fragmentFiber.child,!1,c8,n,void 0,void 0);var r=y(t);if(n.length===0){if(n=r,g(this._fragmentFiber)){e:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break e}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var i=r=n.compareDocumentPosition(e);return n===e?i=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&((n=_(t)[1])===null?i=Node.DOCUMENT_POSITION_PRECEDING:(e=y(n).compareDocumentPosition(e),i=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=y(n[0]),i=y(n[n.length-1]);var a=g(this._fragmentFiber)?t.parentElement:r;if(a==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,a=a.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var o=t.compareDocumentPosition(e),s=i.compareDocumentPosition(e),c=o&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=r&&a&&o&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,(t=r&&t===e||a&&i===e||c||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&t===e||!a&&i===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:o)&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||g8(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function g8(e,t,n,r,i){var a=mr(i);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!a)e:{for(;a!==null;){if(a.tag===7&&(a===t||a.alternate===t)){n=!0;break e}a=a.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(a===null)return a=i.ownerDocument,i===a||i===a.documentElement||i===a.body;e:{for(a=t,t=h(t);a!==null;){if(!(a.tag!==5&&a.tag!==3&&a.tag!==27||a!==t&&a.alternate!==t)){a=!0;break e}a=a.return}a=!1}return a}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!a)&&!(t=a===n)&&((t=re(n,a,x))===null?t=!1:(m(t,!0,te,a,n),a=b,b=null,t=a!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!a)&&!(t=a===r)&&((t=re(r,a,x))===null?t=!1:(m(t,!0,ne,a,r),a=b,ee=b=null,t=a!==null)),t):!1}function _8(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}t8.prototype.scrollIntoView=function(e){if(typeof e==`object`)throw Error(s(566));var t=[];m(this._fragmentFiber.child,!1,c8,t,void 0,void 0);var n=!1!==e;if(t.length===0){var r=_(this._fragmentFiber);if((r=n?r[1]||r[0]||h(this._fragmentFiber):r[0]||r[1])===null)return;if(r.tag===6){e=y(r),_8(e,n);return}if((r=y(r)).nodeType!==9){if(r.nodeType===11){(n=`host`in r?r.host:null)!==null&&n.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=n?t.length-1:0;r!==(n?-1:t.length);){var i=t[r];i.tag===6?(i=y(i),_8(i,n)):y(i).scrollIntoView(e),r+=n?-1:1}};function v8(e,t){return e=y(e),y8(e,t),!1}function y8(e,t){e.reactFragments??=new Set,e.reactFragments.add(t)}function b8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.addEventListener(i.type,i.attachedListener,i8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){for(var r=0,i=0;i<f8.length;i++){var a=f8[i];(a.fragmentInstance!==t||a.observer!==n||a.instance!==e)&&(f8[r++]=a)}f8.length=r,n.observe(e)}),y8(e,t))}function x8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.removeEventListener(i.type,i.attachedListener,i8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){typeof n.rootMargin==`string`?m8(t,n,e):n.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function S8(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:S8(n),pr(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function C8(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[dr])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if((a=e.getAttribute(`rel`))===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(((a=e.getAttribute(`src`))!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if((e=nx(e.nextSibling))===null)break}return null}function w8(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=nx(e.nextSibling))===null)return null;return e}function T8(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=nx(e.nextSibling))===null)return null;return e}function E8(e){return e.data===`$?`||e.data===`$~`}function ex(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function tx(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function nx(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if((t=e.data)===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var rx=null;function ix(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return nx(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function ax(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function ox(e,t){function n(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener(`focus`,n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener(`focus`,n,!0)}return r}function sx(e,t,n){switch(t=rb(n),e){case`html`:if(!(e=t.documentElement))throw Error(s(452));return e;case`head`:if(!(e=t.head))throw Error(s(453));return e;case`body`:if(!(e=t.body))throw Error(s(454));return e;default:throw Error(s(451))}}function cx(e,t,n){for(var r in n){var i=n[r];n.hasOwnProperty(r)&&i!=null&&$(e,t,r,null,w6,i)}n.dangerouslySetInnerHTML!=null&&(e.textContent=``),e.onclick===Ei&&(e.onclick=null),pr(e)}function lx(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);pr(e)}var ux=new Map,dx=new Set;function fx(e){if(typeof e.getRootNode==`function`){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var px=E.d;E.d={f:function(){var e=px.f(),t=l4();return e||t},r:function(e){var t=hr(e);t!==null&&t.tag===5&&t.type===`form`?ag(t):px.r(e)},D:function(e){px.D(e),hx(`dns-prefetch`,e,null)},C:function(e,t){px.C(e,t),hx(`preconnect`,e,t)},L:function(e,t,n){px.L(e,t,n);var r=mx;if(r&&e&&t){var i=`link[rel="preload"][as="`+di(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+di(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+di(n.imageSizes)+`"]`)):i+=`[href="`+di(e)+`"]`;var a=i;switch(t){case`style`:a=_x(e);break;case`script`:a=xx(e)}if(!(ux.has(a)||(e=S({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),ux.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(vx(a))||t===`script`&&r.querySelector(Sx(a))))){var o=r.createElement(`link`);C6(o,`link`,e),t===`style`&&(o[fr]=!0,o.onload=o.onerror=function(){yr(o)}),vr(o),r.head.appendChild(o)}}},m:function(e,t){px.m(e,t);var n=mx;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+di(r)+`"][href="`+di(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=xx(e)}if(!ux.has(a)&&(e=S({rel:`modulepreload`,href:e},t),ux.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(Sx(a)))return}r=n.createElement(`link`),C6(r,`link`,e),vr(r),n.head.appendChild(r)}}},X:function(e,t){px.X(e,t);var n=mx;if(n&&e){var r=_r(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=S({src:e,async:!0},t),(t=ux.get(i))&&Ex(e,t),a=n.createElement(`script`),vr(a),C6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}},S:function(e,t,n){px.S(e,t,n);var r=mx;if(r&&e){var i=_r(r).hoistableStyles,a=_x(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(vx(a)))s.loading=5;else{e=S({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=ux.get(a))&&Tx(e,n);var c=o=r.createElement(`link`);vr(c),C6(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,wx(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}},M:function(e,t){px.M(e,t);var n=mx;if(n&&e){var r=_r(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=S({src:e,async:!0,type:`module`},t),(t=ux.get(i))&&Ex(e,t),a=n.createElement(`script`),vr(a),C6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}};var mx=typeof document>`u`?null:document;function hx(e,t,n){var r=mx;if(r&&typeof t==`string`&&t){var i=di(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),dx.has(i)||(dx.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),C6(t,`link`,e),vr(t),r.head.appendChild(t)))}}function gx(e,t,n,r){var i=(i=it.current)?fx(i):null;if(!i)throw Error(s(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(n=_x(n.href),t=_r(i).hoistableStyles,(r=t.get(n))||(r={type:`style`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=_x(n.href);var a=_r(i).hoistableStyles,o=a.get(e);if(o||(i=i.ownerDocument||i,o={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},a.set(e,o),(a=i.querySelector(vx(e)))?a._p||(o.instance=a,o.state.loading=5):((a=ux.get(e))||(a={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},ux.set(e,a)),bx(i,e,a,o.state))),t&&r===null)throw Error(s(528,``));return o}if(t&&r!==null)throw Error(s(529,``));return null;case`script`:return t=n.async,typeof(n=n.src)==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(n=xx(n),t=_r(i).hoistableScripts,(r=t.get(n))||(r={type:`script`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(s(444,e))}}function _x(e){return`href="`+di(e)+`"`}function vx(e){return`link[rel="stylesheet"][`+e+`]`}function yx(e){return S({},e,{"data-precedence":e.precedence,precedence:null})}function bx(e,t,n,r){if(t=e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)){if(!0!==t[fr]){r.loading=1;return}}else t=e.createElement(`link`),t[fr]=!0,t.onload=t.onerror=yr.bind(null,t),C6(t,`link`,n),vr(t),e.head.appendChild(t);r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2})}function xx(e){return`[src="`+di(e)+`"]`}function Sx(e){return`script[async]`+e}function Cx(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+di(n.href)+`"]`);if(r)return t.instance=r,vr(r),r;var i=S({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),vr(r),C6(r,`style`,i),wx(r,n.precedence,e),t.instance=r;case`stylesheet`:i=_x(n.href);var a=e.querySelector(vx(i));if(a)return t.state.loading|=4,t.instance=a,vr(a),a;r=yx(n),(i=ux.get(i))&&Tx(r,i),a=(e.ownerDocument||e).createElement(`link`),vr(a);var o=a;return o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),C6(a,`link`,r),t.state.loading|=4,wx(a,n.precedence,e),t.instance=a;case`script`:return a=xx(n.src),(i=e.querySelector(Sx(a)))?(t.instance=i,vr(i),i):(r=n,(i=ux.get(a))&&(r=S({},n),Ex(r,i)),e=e.ownerDocument||e,i=e.createElement(`script`),vr(i),C6(i,`link`,r),e.head.appendChild(i),t.instance=i);case`void`:return null;default:throw Error(s(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,wx(r,n.precedence,e));return t.instance}function wx(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n).insertBefore(e,t.firstChild)}function Tx(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function Ex(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var e5=null;function t5(e,t,n){if(e5===null){var r=new Map,i=e5=new Map;i.set(n,r)}else i=e5,(r=i.get(n))||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[dr]||a[ir]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function n5(e,t,n){(e=e.ownerDocument||e).head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function r5(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;return t.rel!==`stylesheet`||(e=t.disabled,typeof t.precedence==`string`&&e==null);case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function i5(e,t){return e===`img`&&t.src!=null&&t.src!==``&&t.onLoad==null&&t.loading!==`lazy`}function a5(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function o5(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==`number`?devicePixelRatio:1)*.25}function s5(e,t){typeof t.decode==`function`&&(e.imgCount++,t.complete||(e.imgBytes+=o5(t),e.suspenseyImages.push(t)),e=p5.bind(e),t.decode().then(e,e))}function c5(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=_x(r.href),a=t.querySelector(vx(i));if(a){typeof(t=a._p)==`object`&&t&&typeof t.then==`function`&&(e.count++,e=f5.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,vr(a);return}a=t.ownerDocument||t,r=yx(r),(i=ux.get(i))&&Tx(r,i),a=a.createElement(`link`),vr(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),C6(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=f5.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var l5=0;function u5(e,t){return e.stylesheets&&e.count===0&&h5(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&l5===0&&(l5=62500*eb());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>l5?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function d5(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)h5(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function f5(){this.count--,d5(this)}function p5(){this.imgCount--,d5(this)}var m5=null;function h5(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,m5=new Map,t.forEach(g5,e),m5=null,f5.call(e))}function g5(e,t){if(!(t.state.loading&4)){var n=m5.get(e);if(n)var r=n.get(null);else{n=new Map,m5.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),(a=n.get(o)||r)===r&&n.set(null,i),n.set(o,i),this.count++,r=f5.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e).insertBefore(i,e.firstChild),t.state.loading|=4}}var _5={$$typeof:ue,Provider:null,Consumer:null,_currentValue:Te,_currentValue2:Te,_threadCount:0};function v5(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=bn(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=bn(0),this.hiddenUpdates=bn(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.transitionTypes=null,this.incompleteTransitions=new Map}function y5(e,t,n,r,i,a,o,s,c,l,u,d){return e=new v5(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=pl(3,null,null,t),e.current=a,a.stateNode=e,t=dd(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},bf(a),e}function b5(e,t,n,r,i,a){i=function(e){return e?e=dl:dl}(i),r.context===null?r.context=i:r.pendingContext=i,r=Sf(t),r.payload={element:n},(a=a===void 0?null:a)!==null&&(r.callback=a),(n=Cf(e,r,t))!==null&&(i4(n,e,t),wf(n,e,t))}function x5(e,t){if((e=e.memoizedState)!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function S5(e,t){x5(e,t),(e=e.alternate)&&x5(e,t)}function C5(e){if(e.tag===13||e.tag===31){var t=cl(e,67108864);t!==null&&i4(t,e,67108864),S5(e,67108864)}}function w5(e){if(e.tag===13||e.tag===31){var t=t4();t=En(t);var n=cl(e,t);n!==null&&i4(n,e,t),S5(e,t)}}var T5=!0;function E5(e,t,n,r){var i=T.T;T.T=null;var a=E.p;try{E.p=2,t7(e,t,n,r)}finally{E.p=a,T.T=i}}function e7(e,t,n,r){var i=T.T;T.T=null;var a=E.p;try{E.p=8,t7(e,t,n,r)}finally{E.p=a,T.T=i}}function t7(e,t,n,r){if(T5){var i=n7(r);if(i===null)p6(e,t,r,r7,n),m7(e,r);else if(g7(i,e,t,n,r))r.stopPropagation();else if(m7(e,r),t&4&&-1<p7.indexOf(e)){for(;i!==null;){var a=hr(i);if(a!==null)switch(a.tag){case 3:if((a=a.stateNode).current.memoizedState.isDehydrated){var o=mn(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-cn(o);s.entanglements[1]|=c,o&=~c}x3(a),!(W&6)&&(m2=St()+500,S3(0,!1))}}break;case 31:case 13:(s=cl(a,2))!==null&&i4(s,a,2),l4(),S5(a,2)}if((a=n7(r))===null&&p6(e,t,r,r7,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else p6(e,t,r,null,n)}}function n7(e){return e=ta(e),i7(e)}var r7=null;function i7(e){if(r7=null,(e=mr(e))!==null){var t=c(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if((e=l(t))!==null)return e;e=null}else if(n===31){if((e=u(t))!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return r7=e,null}function a7(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`fullscreenerror`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`resize`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(Ct()){case wt:return 2;case Tt:return 8;case Et:case en:return 32;case tn:return 268435456;default:return 32}default:return 32}}var o7=!1,s7=null,c7=null,l7=null,u7=new Map,d7=new Map,f7=[],p7=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function m7(e,t){switch(e){case`focusin`:case`focusout`:s7=null;break;case`dragenter`:case`dragleave`:c7=null;break;case`mouseover`:case`mouseout`:l7=null;break;case`pointerover`:case`pointerout`:u7.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:d7.delete(t.pointerId)}}function h7(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=hr(t))!==null&&C5(t),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function g7(e,t,n,r,i){switch(t){case`focusin`:return s7=h7(s7,e,t,n,r,i),!0;case`dragenter`:return c7=h7(c7,e,t,n,r,i),!0;case`mouseover`:return l7=h7(l7,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return u7.set(a,h7(u7.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,d7.set(a,h7(d7.get(a)||null,e,t,n,r,i)),!0}return!1}function _7(e){var t=mr(e.target);if(t!==null){var n=c(t);if(n!==null){if((t=n.tag)===13){if((t=l(n))!==null){e.blockedOn=t,nr(e.priority,function(){w5(n)});return}}else if(t===31){if((t=u(n))!==null){e.blockedOn=t,nr(e.priority,function(){w5(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function v7(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=n7(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);ea=r,n.target.dispatchEvent(r),ea=null}else return(t=hr(n))!==null&&C5(t),e.blockedOn=n,!1;t.shift()}return!0}function y7(e,t,n){v7(e)&&n.delete(t)}function b7(){o7=!1,s7!==null&&v7(s7)&&(s7=null),c7!==null&&v7(c7)&&(c7=null),l7!==null&&v7(l7)&&(l7=null),u7.forEach(y7),d7.forEach(y7)}function x7(e,n){e.blockedOn===n&&(e.blockedOn=null,o7||(o7=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,b7)))}var S7=null;function C7(e){S7!==e&&(S7=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){S7===e&&(S7=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(i7(r||n)===null)continue;break}var a=hr(n);a!==null&&(e.splice(t,3),t-=3,rg(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function w7(e){function t(t){return x7(t,e)}s7!==null&&x7(s7,e),c7!==null&&x7(c7,e),l7!==null&&x7(l7,e),u7.forEach(t),d7.forEach(t);for(var n=0;n<f7.length;n++){var r=f7[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<f7.length&&(n=f7[0]).blockedOn===null;)_7(n),n.blockedOn===null&&f7.shift();if((n=(e.ownerDocument||e).$$reactFormReplay)!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[ar]||null;if(typeof a==`function`)o||C7(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[ar]||null)s=o.formAction;else if(i7(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),C7(n)}}}function T7(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function E7(e){this._internalRoot=e}e9.prototype.render=E7.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));b5(t.current,t4(),e,t,null,null)},e9.prototype.unmount=E7.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;b5(e.current,2,null,e,null,null),l4(),t[or]=null}};function e9(e){this._internalRoot=e}e9.prototype.unstable_scheduleHydration=function(e){if(e){var t=tr();e={blockedOn:null,target:e,priority:t};for(var n=0;n<f7.length&&t!==0&&t<f7[n].priority;n++);f7.splice(n,0,e),n===0&&_7(e)}};var t9=r.version;if(t9!==`19.3.1`)throw Error(s(527,t9,`19.3.1`));E.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(s(188)):(e=Object.keys(e).join(`,`),Error(s(268,e)));return e=f(t),e=e===null?null:p(e),e=e===null?null:e.stateNode};var n9={bundleType:0,version:`19.3.1`,rendererPackageName:`react-dom`,currentDispatcherRef:T,reconcilerVersion:`19.3.1`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var r9=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!r9.isDisabled&&r9.supportsFiber)try{an=r9.inject(n9),on=r9}catch{}}e.createRoot=function(e,t){if(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)throw Error(s(299));var n=!1,r=``,i=Eg,a=e_,o=t_;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(i=t.onUncaughtError),t.onCaughtError!==void 0&&(a=t.onCaughtError),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),t=y5(e,1,!1,null,null,n,r,null,i,a,o,T7),e[or]=t.current,d6(e),new E7(t)}})),c=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=s()})),l=e=>e.replace(/([a-z0-9])([A-Z])/g,`$1-$2`).toLowerCase(),u=e=>e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,n)=>n?n.toUpperCase():t.toLowerCase()),d=e=>{let t=u(e);return t.charAt(0).toUpperCase()+t.slice(1)},f=(...e)=>e.filter((e,t,n)=>!!e&&e.trim()!==``&&n.indexOf(e)===t).join(` `).trim(),p=e=>{for(let t in e)if(t.startsWith(`aria-`)||t===`role`||t===`title`)return!0},m={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:2,strokeLinecap:`round`,strokeLinejoin:`round`},h=i(),g=h.forwardRef(({color:e=`currentColor`,size:t=24,strokeWidth:n=2,absoluteStrokeWidth:r,className:i=``,children:a,iconNode:o,...s},c)=>h.createElement(`svg`,{ref:c,...m,width:t,height:t,stroke:e,strokeWidth:r?Number(n)*24/Number(t):n,className:f(`lucide`,i),...!a&&!p(s)&&{"aria-hidden":`true`},...s},[...o.map(([e,t])=>h.createElement(e,t)),...Array.isArray(a)?a:[a]])),_=(e,t)=>{let n=h.forwardRef(({className:n,...r},i)=>h.createElement(g,{ref:i,iconNode:t,className:f(`lucide-${l(d(e))}`,`lucide-${e}`,n),...r}));return n.displayName=d(e),n},v=_(`download`,[[`path`,{d:`M12 15V3`,key:`m9g1x1`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}],[`path`,{d:`m7 10 5 5 5-5`,key:`brsn70`}]]),y=_(`play`,[[`path`,{d:`M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z`,key:`10ikf1`}]]),b=_(`refresh-cw`,[[`path`,{d:`M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8`,key:`v9h5vc`}],[`path`,{d:`M21 3v5h-5`,key:`1q7to0`}],[`path`,{d:`M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16`,key:`3uifl3`}],[`path`,{d:`M8 16H3v5`,key:`1cv678`}]]),ee=_(`trash-2`,[[`path`,{d:`M10 11v6`,key:`nco0om`}],[`path`,{d:`M14 11v6`,key:`outv1u`}],[`path`,{d:`M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6`,key:`miytrc`}],[`path`,{d:`M3 6h18`,key:`d0wm0j`}],[`path`,{d:`M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2`,key:`e791ji`}]]),te=_(`upload`,[[`path`,{d:`M12 3v12`,key:`1x0j5s`}],[`path`,{d:`m17 8-5-5-5 5`,key:`7q97r8`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}]]),ne=c();function x(e,t,n,r){let i=Number(e);return Number.isFinite(i)?Math.max(t,Math.min(n,Math.round(i))):r}function re(e){let t=e.backend===`qualcomm`||e.backend===`zink`?e.backend:`turnip`,n=e.cooling===`tec`||e.cooling===`fan`||e.cooling===`air_fan`?e.cooling===`air_fan`?`fan`:e.cooling:`passive`,r=x(e.max_clk,450,1100,960),i=x(e.min_clk,220,Math.max(220,r-80),320),a=function(e,t,n,r){let i=Number(e);return Number.isFinite(i)?Math.max(t,Math.min(n,Number(i.toFixed(1)))):r}(e.tdp,4.5,14,8.5),o=e.physics_mask===`0x3F`||e.physics_mask===`0xC0`?e.physics_mask:`0xFF`,s=x(e.physics_threads,2,8,8),c=x(e.cache_gb,2,12,4),l=e.zram_safe===!1?0:1,u=e.render_res===`1440x3120`||e.render_res===`720x1560`?e.render_res:`1080x2340`,d=x(e.refresh_hz,10,120,120),f=e.hdr===!1?0:1,p=e.audio_ll===!1?0:1,m=e.hw_video===!1?0:1,h=e.npu===!1?0:1,g=e.dxvk===!1?0:1,_=[`backend=${t}`,`cooling=${n}`,`max_clk=${r}`,`min_clk=${i}`,`tdp=${a}`,`physics_mask=${o}`,`physics_threads=${s}`,`cache_gb=${c}`,`zram_safe=${l}`,`render_res=${u}`,`refresh_hz=${d}`,`hdr=${f}`,`audio_ll=${p}`,`hw_video=${m}`,`npu=${h}`,`dxvk=${g}`,``].join(`
`),v=typeof e.app==`string`?e.app.trim():``;return{conf:_,appName:v&&/^[a-zA-Z0-9._-]{1,64}$/.test(v)?v:null}}function S(e){let t={};for(let n of e.split(`
`)){let e=n.trim();if(e.startsWith(`export `)){let n=/^export\s+([A-Z0-9_]+)="?(.*?)"?$/.exec(e);n&&(t[n[1]]=n[2])}}return t}function ie(e){let t=[],n=[],r=[],i=0,a=0,o=0,s=0,c=null,l=null;for(let u of e.split(`
`)){let e=/^\[app\]\s+Input='[^']*'\s+->\s+matched='([^']+)'\s+\(profile=([^)]+)\)/.exec(u.trim());e&&(c=e[1],l=e[2]);let d=/^\[sanitize\]\s+Auto-fixed\s+\d+\s+issues:\s+(.*)$/.exec(u.trim());d&&r.push(...d[1].split(` | `).map(e=>e.trim()).filter(Boolean));let f=/^\[adapt\]\s+(.*)$/.exec(u.trim());f&&r.push(...f[1].split(` | `).map(e=>e.trim()).filter(Boolean));let p=/^\[plan\].*Active CPU Cores=(\d+)\/\d+\s+\|\s+CPU=(\d+)%\s+GPU=(\d+)%\s+NPU=(\d+)%/.exec(u.trim());p&&(s=Number(p[1]),i=Number(p[2]),a=Number(p[3]),o=Number(p[4]));let m=/^\s*CPU(\d+)\s+\((\d+)-(\d+)\s+MHz\):\s+(\d+)%\s+\[([^\]]+)\]/.exec(u);m&&t.push({id:Number(m[1]),minMhz:Number(m[2]),maxMhz:Number(m[3]),loadPct:Number(m[4]),role:m[5]});let h=/^\s*GPU Slice\s+(\d+)\s+\((\d+)\s+MB GMEM\):\s+(\d+)%/.exec(u);h&&n.push({id:Number(h[1]),gmemMb:Number(h[2]),loadPct:Number(h[3])})}return{activeCpuCores:s,cpuSharePct:i,gpuSharePct:a,npuSharePct:o,cores:t,slices:n,fixes:r,detectedApp:c,matchedProfile:l,env:S(e)}}function ae(e){let t={};for(let n of e.split(`
`)){let e=/^\s{2}([A-Za-z /]+?)\s*:\s*(.+)$/.exec(n);e&&(t[e[1].trim()]=e[2].trim())}return t}function oe(e,t){let n=e.indexOf(`#!/system/bin/sh`);return{ok:!0,confText:t,script:(n>=0?e.slice(n):e).trim(),notices:n>0?e.slice(0,n).split(`
`).map(e=>e.trim()).filter(Boolean):[]}}function se(e,t){return{ok:!0,confText:t,...ie(e),deviceFields:ae(e),raw:e.trim()}}function C(){return typeof window>`u`?void 0:window.AdrenoNative}function ce(e){let t=``;for(let n=0;n<e.length;n+=32768)t+=String.fromCharCode(...e.subarray(n,n+32768));return btoa(t)}function le(e){return Uint8Array.from(atob(e),e=>e.charCodeAt(0))}function ue(e,t,n=``,r=``){let i=JSON.parse(e.runCli(t,n,r));if(!i.ok)throw Error(i.error||`تعذر تشغيل أداة adrenoforge_cli`);return i.out}function de(e,t,n){let r=n??{};switch(t){case`/api/health`:return ue(e,`device`),{ok:!0,service:`AdrenoForge 8E (on device)`,nativeCliReady:!0};case`/api/device`:case`/api/probe`:{let n=ue(e,t===`/api/device`?`device`:`probe`);return{ok:!0,fields:ae(n),raw:n.trim()}}case`/api/plan`:{let{conf:t,appName:n}=re(r);return se(ue(e,`plan`,t,n??``),t)}case`/api/app-profile`:{let t=ue(e,`app`,``,re(r).appName??`generic`);return{ok:!0,...ie(t),raw:t.trim()}}case`/api/tune-script`:{let{conf:t}=re(r);return oe(ue(e,`tune`,t),t)}case`/api/artifacts`:return{ok:!0,target:`android-arm64`,items:JSON.parse(e.listNativeLibs())};default:throw Error(`مسار غير معروف: ${t}`)}}async function fe(e,t,n,r){let i=C();if(i)try{return{status:200,ok:!0,data:de(i,t,n)}}catch(e){return{status:500,ok:!1,data:{ok:!1,error:e.message}}}let a=await fetch(t,{method:e,headers:n===void 0?void 0:{"Content-Type":`application/json`},body:n===void 0?void 0:JSON.stringify(n),signal:r}),o;try{o=await a.json()}catch{throw Error(`الخادم لم يُرجع ردّاً صالحاً (HTTP ${a.status})`)}return{status:a.status,ok:a.ok,data:o}}var pe=e((e=>{var t=Symbol.for(`react.transitional.element`);function n(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.jsx=n,e.jsxs=n})),w=e(((e,t)=>{t.exports=pe()}))();function me({config:e}){let t=[{method:`GET`,path:`/api/health`,title:`فحص جاهزية الخادم والأداة الأصلية`},{method:`GET`,path:`/api/device`,title:`مواصفات SM8750 المرجعية الكاملة`},{method:`GET`,path:`/api/probe`,title:`قراءة حية للرام والحرارة وحالة SVE`},{method:`POST`,path:`/api/plan`,title:`حساب خطة الأنوية الثمانية وتنظيف التعارضات`,body:()=>e},{method:`POST`,path:`/api/app-profile`,title:`اختبار كشف المحاكي (Eden)`,body:()=>({app:`org.eden.emulator`})},{method:`POST`,path:`/api/tune-script`,title:`توليد سكربت ADB/Root الآمن`,body:()=>e},{method:`GET`,path:`/api/artifacts`,title:`سرد ملفات .so المبنية فعلياً وأحجامها`}],[n,r]=h.useState(t[0]),[i,a]=h.useState(``),[o,s]=h.useState(``),[c,l]=h.useState(!1),u=async e=>{r(e),l(!0),a(``);let t=performance.now();try{let n=await fe(e.method,e.path,e.body?.()),r=Math.round(performance.now()-t);s(`HTTP ${n.status} · ${r} ms`),a(JSON.stringify(n.data,null,2))}catch(e){s(`Error`),a(String(e))}finally{l(!1)}},d=n.method===`GET`?`curl -s http://localhost:3000${n.path}`:`curl -s -X POST http://localhost:3000${n.path} -H "Content-Type: application/json" -d '${JSON.stringify(n.body?n.body():{})}'`;return w.jsxs(`div`,{className:`space-y-8`,children:[w.jsxs(`section`,{className:`space-y-2 border-b border-white/10 pb-6`,children:[w.jsx(`h1`,{className:`text-2xl font-bold text-[#F1F5F9]`,children:`الواجهة البرمجية و ABI بلغة C11`}),w.jsxs(`p`,{className:`text-sm text-[#94A3B8] max-w-2xl leading-relaxed`,children:[C()?`داخل التطبيق لا يوجد خادم: هذه المسارات تشغّل أداة C على هاتفك مباشرة. `:``,`جميع المسارات التالية تنفّذ ثنائيات `,w.jsx(`span`,{className:`font-mono text-[#CBD5E1]`,dir:`ltr`,children:`adrenoforge_cli`}),` المبنية من الكود المصدري داخل `,w.jsx(`span`,{className:`font-mono`,dir:`ltr`,children:`/native`}),` (نِسب التحميل في الخطة تقديرية).`]})]}),w.jsxs(`section`,{className:`grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch`,children:[w.jsx(`div`,{className:`lg:col-span-5 rounded-xl border border-white/10 bg-[#111722] p-4 divide-y divide-white/5`,children:t.map(e=>{let t=n.path===e.path;return w.jsxs(`button`,{type:`button`,onClick:()=>u(e),className:`w-full py-3 px-3 flex items-center justify-between gap-3 text-right rounded-lg transition-colors cursor-pointer ${t?`bg-[#172554]/50`:`hover:bg-white/[0.03]`}`,children:[w.jsxs(`div`,{className:`min-w-0 space-y-0.5`,children:[w.jsxs(`div`,{className:`flex items-center gap-2 font-mono text-xs`,dir:`ltr`,children:[w.jsx(`span`,{className:e.method===`POST`?`text-[#93C5FD]`:`text-[#86EFAC]`,children:e.method}),w.jsx(`span`,{className:`text-[#F1F5F9] truncate`,children:e.path})]}),w.jsx(`p`,{className:`text-xs text-[#94A3B8] truncate`,children:e.title})]}),w.jsx(y,{className:`w-3.5 h-3.5 text-[#94A3B8] shrink-0`})]},e.path)})}),w.jsxs(`div`,{className:`lg:col-span-7 rounded-xl border border-white/10 bg-[#111722] p-5 space-y-4 flex flex-col`,children:[w.jsxs(`div`,{className:`flex items-center justify-between gap-3`,children:[w.jsxs(`span`,{className:`font-mono text-xs text-[#CBD5E1]`,dir:`ltr`,children:[n.method,` `,n.path]}),w.jsx(`span`,{className:`font-mono text-xs text-[#94A3B8]`,dir:`ltr`,children:c?`Running…`:o||`Ready`})]}),!C()&&w.jsx(`pre`,{className:`font-mono text-[11px] text-[#94A3B8] bg-[#0A0F18] rounded-lg p-3 overflow-x-auto`,dir:`ltr`,children:d}),w.jsx(`pre`,{className:`flex-1 min-h-[260px] max-h-[420px] font-mono text-xs text-[#E6EDF3] bg-[#0A0F18] rounded-lg p-4 overflow-auto leading-relaxed`,dir:i?`ltr`:`rtl`,children:i||`اضغط أي مسار على اليمين لتشغيله وعرض الاستجابة الحقيقية.`})]})]}),w.jsxs(`section`,{className:`rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:`الدوال المصدّرة داخل مكتبات C11 (.so)`}),w.jsx(`div`,{className:`overflow-x-auto`,children:w.jsxs(`table`,{className:`w-full text-xs text-right`,children:[w.jsx(`thead`,{className:`border-b border-white/10 text-[#94A3B8]`,children:w.jsxs(`tr`,{children:[w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`المكتبة`}),w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`الدوال الأساسية (C ABI)`}),w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`الدور`})]})}),w.jsxs(`tbody`,{className:`divide-y divide-white/5`,children:[w.jsxs(`tr`,{children:[w.jsx(`td`,{className:`py-3 px-2 font-mono text-[#F1F5F9] whitespace-nowrap`,dir:`ltr`,children:`libadreno830_sched.so`}),w.jsx(`td`,{className:`py-3 px-2 font-mono text-[#93C5FD]`,dir:`ltr`,children:`af_device_get_caps · af_device_probe_runtime · af_detect_app_profile · af_config_resolve_issues`}),w.jsx(`td`,{className:`py-3 px-2 text-[#94A3B8]`,children:`الجدولة، القراءة اللحظية، وحماية ARMv8.7-A`})]}),w.jsxs(`tr`,{children:[w.jsx(`td`,{className:`py-3 px-2 font-mono text-[#F1F5F9] whitespace-nowrap`,dir:`ltr`,children:`libadreno830_nsp.so`}),w.jsx(`td`,{className:`py-3 px-2 font-mono text-[#93C5FD]`,dir:`ltr`,children:`af_nsp_parse_pfs0 · af_nsp_scan_directory · af_nsp_apply_unified_profile`}),w.jsx(`td`,{className:`py-3 px-2 text-[#94A3B8]`,children:`تحليل ترويسات PFS0 وتوحيد رايات الألعاب`})]}),w.jsxs(`tr`,{children:[w.jsx(`td`,{className:`py-3 px-2 font-mono text-[#F1F5F9] whitespace-nowrap`,dir:`ltr`,children:`libadrenoforge_icd.so`}),w.jsx(`td`,{className:`py-3 px-2 font-mono text-[#93C5FD]`,dir:`ltr`,children:`vk_icdNegotiateLoaderICDInterfaceVersion · vk_icdGetInstanceProcAddr · af_icd_get_counters`}),w.jsx(`td`,{className:`py-3 px-2 text-[#94A3B8]`,children:`اعتراض Vulkan وتمرير التنفيذ إلى Turnip`})]})]})]})})]})]})}var he={physicsTarget:`cpu_prime_perf`,physicsThreads:8,physicsAffinityMask:`0xFF`,gpuRenderIsolation:!0,npuUpscaling:!0,npuFrameAssist:!0,npuShaderPrefetch:!0,npuAudioSpatial:!0,npuThermalGovernor:!0,npuPrecision:`mixed_int8_fp16`};function ge(e){return e.hetero?{...he,...e.hetero}:he}var _e={mesaBranch:`turnip_a8xx_exp`,ndkVersion:`r27c`,ltoBuild:!0,marchTune:`armv8.7-a+fp16+bf16+i8mm+dotprod+crypto`,lrzMode:`full_fast_clear`,descriptorMode:`descriptor_buffer`,ubwcVersion:`ubwc_v5`,sliceStrategy:`auto_sliced`,vrsTier:`tier2_auto`,concurrentBinning:!0,highPriorityQueue:!0,compilerThreads:8,ir3PreambleOpt:!0,ir3UboPushOpt:!0,ir3Fp16Promotion:!0,ir3BindlessTex:!0,tuBreadcrumbs:!1,shaderCacheMaxGb:4,dxvkInvariantPosition:!0,ir3DebugFlags:[],fdDevFeatures:[`enable_tp_ubwc_flag_hint`,`has_hw_multiview`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_lrz_dir_tracking`,`has_z24uint_s8uint`,`has_8bit_ubo`],mesaPatchNotes:`تحسين تخطيط شرائح GMEM الثلاث ومطابقة UBWC v5 وLRZ Dir Tracking لـ Adreno 830.`};function ve(e){return e.turnip?{..._e,...e.turnip}:_e}var ye={turnip_a8xx:{name:`Mesa Turnip (Adreno 8xx)`,short:`Turnip 8xx`,libraryName:`libvulkan_freedreno.so`,vendor:`Mesa / Freedreno`,summary:`الأفضل لمحاكيات PC والكونسول مع تحكم كامل بـ TU_DEBUG ودعم موسّع لإضافات Vulkan.`},qualcomm_v800:{name:`Qualcomm Proprietary v800+`,short:`Qualcomm v800`,libraryName:`vulkan.ad0830.so`,vendor:`Qualcomm Technologies`,summary:`التعريف الرسمي المدمج للألعاب الأصلية؛ استقرار عالٍ وكفاءة طاقة ممتازة مع Vulkan وGLES.`},hybrid_zink:{name:`Hybrid Turnip + Zink GL`,short:`Hybrid Zink`,libraryName:`libvulkan_zink_ad830.so`,vendor:`Mesa Hybrid Stack`,summary:`طبقة مترجمة لتشغيل OpenGL الثقيل فوق Vulkan بأقصى استغلال لمعمارية Adreno 830.`}};({..._e}),{..._e},{..._e},{..._e};var be={id:`preset-stock-balanced`,name:`Adreno 830 القياسي المتوازن`,author:`AdrenoForge Lab`,version:`800.14.0`,description:`توازن هندسي مثالي بين استقرار الإطارات والحرارة للاستخدام اليومي والألعاب الأصلية.`,createdAt:`2026-01-10T09:00:00.000Z`,updatedAt:`2026-01-10T09:00:00.000Z`,backend:`qualcomm_v800`,renderPath:`gmem_auto`,presentMode:`mailbox`,dxvkStack:`none`,gpuMaxClkMhz:960,gpuMinClkMhz:320,gpuGovernor:`msm-adreno-tz`,adrenoBoostLevel:1,forceBusOn:!1,forceClkOn:!1,forceRailOn:!1,ubwcEnabled:!0,shaderDiskCache:!0,asyncShaderCompile:!0,gmemSizeMb:12,resolutionScale:1,anisotropicFilter:8,maxFpsCap:90,tdpLimitWatts:7.2,thermalCeilingC:46,thermalCurve:`adaptive`,bypassCharging:!1,coolingMode:`passive`,primeCpuCapGhz:3.9,tuDebugFlags:[`noconform`,`gmem`],vulkanExtensions:[`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`,`VK_KHR_push_descriptor`,`VK_EXT_graphics_pipeline_library`,`VK_EXT_depth_clip_enable`],customEnvPairs:``};({...be}),{...be},{...be};var xe=[{titleId:`0100F2C0115B6000`,name:`The Legend of Zelda: Tears of the Kingdom`,engine:`Nintendo EPD ModuleSystem`,recommendedMaxClk:1020,recommendedMinClk:460,recommendedTdp:9.2,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`unaligned_store`,`dynamic`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_hw_multiview`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_lrz_dir_tracking`,`has_z24uint_s8uint`,`has_8bit_ubo`],vulkanExtensions:[`VK_EXT_descriptor_buffer`,`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_EXT_robustness2`,`VK_EXT_depth_clip_enable`,`VK_KHR_dynamic_rendering`,`VK_KHR_push_descriptor`],needsAstc:!0,notes:`تفعيل unaligned_store وASTC العتادي يعالج الضباب والظلال مع حفظ سرعة GMEM الكاملة.`},{titleId:`01007EF00011E000`,name:`The Legend of Zelda: Breath of the Wild`,engine:`Nintendo EPD Havok`,recommendedMaxClk:960,recommendedMinClk:420,recommendedTdp:8.2,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`dynamic`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_lrz_dir_tracking`,`has_z24uint_s8uint`],vulkanExtensions:[`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_EXT_depth_clip_enable`,`VK_KHR_dynamic_rendering`,`VK_EXT_robustness2`],needsAstc:!0,notes:`أداء ثابت على 60 FPS مع ضغط UBWC v5 وحرارة منخفضة جداً على Adreno 830.`},{titleId:`0100000000010000`,name:`Super Mario Odyssey`,engine:`Nintendo EPD sead`,recommendedMaxClk:940,recommendedMinClk:400,recommendedTdp:7.8,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`dynamic`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_lrz_dir_tracking`],vulkanExtensions:[`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`,`VK_KHR_push_descriptor`],needsAstc:!0,notes:`متوافق تماماً مع 60 FPS المستدامة باستخدام Early Preamble وGMEM 12MB.`},{titleId:`0100152000022000`,name:`Mario Kart 8 Deluxe`,engine:`Nintendo LunchPack`,recommendedMaxClk:880,recommendedMinClk:360,recommendedTdp:7,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`dynamic`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`],vulkanExtensions:[`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`],needsAstc:!0,notes:`تعمل بكفاءة استثنائية مع توفير بطارية مرتفع حتى بدقة 2x.`},{titleId:`01006A800016E000`,name:`Super Smash Bros. Ultimate`,engine:`Bandai Namco / Sora`,recommendedMaxClk:980,recommendedMinClk:460,recommendedTdp:8.5,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`dynamic`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_lrz_dir_tracking`],vulkanExtensions:[`VK_EXT_graphics_pipeline_library`,`VK_EXT_descriptor_buffer`,`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`],needsAstc:!0,notes:`طابور hiprio مع GPL يلغي أي تقطيع عند تنفيذ الضربات القاضية والمؤثرات السريعة.`},{titleId:`0100A3D008C5C000`,name:`Pokémon Scarlet`,engine:`Game Freak Trinity`,recommendedMaxClk:1040,recommendedMinClk:460,recommendedTdp:9.4,lrzMode:`no_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`nolrzfc`,`forcecbuf`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_z24uint_s8uint`,`has_8bit_ubo`],vulkanExtensions:[`VK_EXT_descriptor_buffer`,`VK_EXT_graphics_pipeline_library`,`VK_EXT_robustness2`,`VK_EXT_depth_clip_enable`,`VK_KHR_shader_float16_int8`],needsAstc:!0,notes:`تعطيل LRZ Fast Clear يصلح وميض الأراضي والظلال في المناطق المفتوحة الواسعة.`},{titleId:`01006F8002326000`,name:`Animal Crossing: New Horizons`,engine:`Nintendo EPD LunchPack`,recommendedMaxClk:820,recommendedMinClk:320,recommendedTdp:6.4,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_sampler_astc_decode_mode`,`has_fs_tex_prefetch`],vulkanExtensions:[`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`],needsAstc:!0,notes:`استهلاك طاقة منخفض للغاية وحرارة هادئة لفترات لعب طويلة.`},{titleId:`010093801237C000`,name:`Metroid Dread`,engine:`MercurySteam Engine`,recommendedMaxClk:860,recommendedMinClk:380,recommendedTdp:6.8,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`dynamic`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`],vulkanExtensions:[`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`],needsAstc:!0,notes:`ثبات كامل عند 60/120 FPS مع أقل زمن استجابة إطار ممكن.`},{titleId:`010074F013262000`,name:`Xenoblade Chronicles 3`,engine:`Monolith Soft Engine`,recommendedMaxClk:1050,recommendedMinClk:480,recommendedTdp:9.6,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`forcecbuf`,`unaligned_store`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_lrz_dir_tracking`,`has_z24uint_s8uint`],vulkanExtensions:[`VK_EXT_descriptor_buffer`,`VK_EXT_graphics_pipeline_library`,`VK_EXT_robustness2`,`VK_EXT_depth_clip_enable`,`VK_KHR_shader_float16_int8`],needsAstc:!0,notes:`مُحسّن للمناطق المفتوحة الضخمة وإخفاء تقطيع الجسيمات القتالية.`},{titleId:`0100B04011742000`,name:`Monster Hunter Rise`,engine:`Capcom RE Engine`,recommendedMaxClk:1020,recommendedMinClk:460,recommendedTdp:9,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`dynamic`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_sampler_astc_decode_mode`,`has_lrz_dir_tracking`,`has_8bit_ubo`],vulkanExtensions:[`VK_EXT_descriptor_buffer`,`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`,`VK_KHR_push_descriptor`],needsAstc:!0,notes:`محرك RE Engine يستجيب بامتياز مع 8-bit UBO وTexture Prefetch.`},{titleId:`01007820196A6000`,name:`Red Dead Redemption`,engine:`Rockstar RAGE (Double Eleven)`,recommendedMaxClk:1e3,recommendedMinClk:450,recommendedTdp:8.8,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`forcecbuf`,`dynamic`,`hiprio`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`,`has_lrz_dir_tracking`,`has_z24uint_s8uint`,`has_8bit_ubo`],vulkanExtensions:[`VK_EXT_descriptor_buffer`,`VK_EXT_graphics_pipeline_library`,`VK_EXT_robustness2`,`VK_KHR_shader_float16_int8`,`VK_EXT_depth_clip_enable`],needsAstc:!1,notes:`مع تفعيل forcecbuf وDescriptor Buffer تحقق 60 FPS ثابتة بسلاسة عالية.`},{titleId:`0100633007D48000`,name:`Hollow Knight`,engine:`Unity 2D`,recommendedMaxClk:720,recommendedMinClk:280,recommendedTdp:5.4,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`],fdFeatures:[`enable_tp_ubwc_flag_hint`,`has_fs_tex_prefetch`],vulkanExtensions:[`VK_KHR_shader_float16_int8`,`VK_KHR_dynamic_rendering`,`VK_EXT_graphics_pipeline_library`],needsAstc:!1,notes:`مثالية لتوفير البطارية بأقصى سلاسة وإطارات مستقرة بدون أي حرارة.`}];function Se(e){if(!e||!/^[0-9A-F]{16}$/i.test(e))return{kind:`unknown`,label:`غير محدد`,baseTitleId:null};let t=e.toUpperCase(),n=t.slice(13);if(n===`000`)return{kind:`base`,label:`لعبة أساسية`,baseTitleId:t};if(n===`800`)return{kind:`update`,label:`تحديث`,baseTitleId:`${t.slice(0,13)}000`};let r=(BigInt(`0x${t}`)&BigInt(`0xFFFFFFFFFFFFE000`))-BigInt(`0x1000`);return{kind:`dlc`,label:`محتوى إضافي DLC`,baseTitleId:r>=0n?r.toString(16).toUpperCase().padStart(16,`0`):null}}function Ce(e){let t=e.match(/(0100[0-9A-Fa-f]{12})/);return t?t[1].toUpperCase():null}function we(e){return e.replace(/\.nsp$/i,``).replace(/\[[^\]]*\]/g,``).replace(/\([^)]*\)/g,``).replace(/[_]+/g,` `).replace(/\s{2,}/g,` `).trim()||e}function T(e,t){if(e){let t=Se(e),n=xe.find(n=>n.titleId.toUpperCase()===e.toUpperCase()||t.baseTitleId&&n.titleId.toUpperCase()===t.baseTitleId.toUpperCase());if(n)return n}let n=we(t).toLowerCase();return xe.find(e=>{let t=e.name.toLowerCase();return n.includes(t)||t.includes(n)&&n.length>=6})??null}function E(e,t,n){let r=new DataView(e),i=new Uint8Array(e),a=!1,o=0,s=0,c=[],l=Ce(t);if(e.byteLength>=16&&String.fromCharCode(i[0],i[1],i[2],i[3])===`PFS0`){a=!0;let t=r.getUint32(4,!0),n=r.getUint32(8,!0),u=Math.min(t,256),d=16+u*24;if(d+n<=e.byteLength){let e=new TextDecoder(`utf-8`);for(let t=0;t<u;t++){let a=16+t*24,u=r.getUint32(a,!0),f=r.getUint32(a+4,!0),p=r.getUint32(a+8,!0),m=r.getUint32(a+12,!0),h=r.getUint32(a+16,!0),g=f*2**32+u,_=m*2**32+p,v=d+h;for(;v<d+n&&i[v]!==0;)v++;let y=e.decode(i.subarray(d+h,v));if(y.toLowerCase().endsWith(`.nca`)&&o++,y.toLowerCase().endsWith(`.tik`)&&s++,!l){let e=Ce(y);e&&(l=e)}c.length<16&&c.push({name:y,offset:g,size:_})}}}let u=Se(l),d=T(l,t),f=d?d.name:we(t);return{id:`nsp-${l??t}-${n}`,filename:t,fileSizeBytes:n,addedAt:new Date().toISOString(),isValidPfs0:a,headerFormat:a?`PFS0 (NSP)`:`Filename Heuristic`,titleId:l,baseTitleId:u.baseTitleId,packageKind:u.kind,packageKindLabel:u.label,detectedName:f,detectedEngine:d?d.engine:`Switch Vulkan / Generic`,matchedInDatabase:d!==null,ncaCount:o,tikCount:s,entriesPreview:c,recommendedProfile:d?{gpuMaxClkMhz:d.recommendedMaxClk,gpuMinClkMhz:d.recommendedMinClk,tdpLimitWatts:d.recommendedTdp,lrzMode:d.lrzMode,ubwcVersion:d.ubwcVersion,tuDebugFlags:d.tuDebugFlags,fdFeatures:d.fdFeatures,vulkanExtensions:d.vulkanExtensions,needsAstc:d.needsAstc,notes:d.notes}:{gpuMaxClkMhz:980,gpuMinClkMhz:420,tdpLimitWatts:8.6,lrzMode:`full_fast_clear`,ubwcVersion:`ubwc_v5`,tuDebugFlags:[`noconform`,`gmem`,`unaligned_store`,`dynamic`,`hiprio`],fdFeatures:[..._e.fdDevFeatures],vulkanExtensions:[`VK_EXT_descriptor_buffer`,`VK_EXT_graphics_pipeline_library`,`VK_KHR_shader_float16_int8`,`VK_EXT_robustness2`,`VK_EXT_depth_clip_enable`,`VK_KHR_dynamic_rendering`],needsAstc:!0,notes:`إعداد Turnip A830 عام متوافق مع معظم ألعاب NSP غير المدرجة بالقاعدة.`}}}function Te(e){let t=new TextEncoder,n=e.map(e=>{let n=t.encode(e.name),r=new Uint8Array(n.length+1);return r.set(n,0),r}),r=n.reduce((e,t)=>e+t.length,0),i=16+e.length*24+r,a=new ArrayBuffer(i),o=new DataView(a),s=new Uint8Array(a);s[0]=80,s[1]=70,s[2]=83,s[3]=48,o.setUint32(4,e.length,!0),o.setUint32(8,r,!0),o.setUint32(12,0,!0);let c=0,l=0,u=16+e.length*24;return e.forEach((e,t)=>{let r=16+t*24;o.setUint32(r,c>>>0,!0),o.setUint32(r+4,Math.floor(c/2**32),!0),o.setUint32(r+8,e.size>>>0,!0),o.setUint32(r+12,Math.floor(e.size/2**32),!0),o.setUint32(r+16,l,!0),o.setUint32(r+20,0,!0),s.set(n[t],u+l),l+=n[t].length,c+=e.size}),a}function Ee(){return[{filename:`The Legend of Zelda Tears of the Kingdom [0100F2C0115B6000][v0].nsp`,size:16985e6,inner:[{name:`0100f2c0115b60000000000000000001.tik`,size:704},{name:`0100f2c0115b60000000000000000001.cert`,size:1792},{name:`main_program_totk.nca`,size:169e8},{name:`control_totk.cnmt.nca`,size:102400}]},{filename:`Pokemon Scarlet [0100A3D008C5C000][v0].nsp`,size:684e7,inner:[{name:`0100a3d008c5c0000000000000000001.tik`,size:704},{name:`pokemon_scarlet_main.nca`,size:68e8},{name:`meta.cnmt.nca`,size:65536}]},{filename:`Super Mario Odyssey [0100000000010000][v0].nsp`,size:592e7,inner:[{name:`01000000000100000000000000000001.tik`,size:704},{name:`odyssey_program.nca`,size:59e8}]}].map(e=>E(Te(e.inner),e.filename,e.size))}function et(e,t){if(t.length===0)return{};let n=Math.max(...t.map(e=>e.recommendedProfile.gpuMaxClkMhz)),r=Math.max(...t.map(e=>e.recommendedProfile.gpuMinClkMhz)),i=Math.max(...t.map(e=>e.recommendedProfile.tdpLimitWatts)),a=new Set([`noconform`,`gmem`,`dynamic`,`hiprio`]),o=new Set(_e.fdDevFeatures),s=new Set,c=!1;return t.forEach(e=>{e.recommendedProfile.tuDebugFlags.forEach(e=>a.add(e)),e.recommendedProfile.fdFeatures.forEach(e=>o.add(e)),e.recommendedProfile.vulkanExtensions.forEach(e=>s.add(e)),e.recommendedProfile.lrzMode===`no_fast_clear`&&(c=!0),e.recommendedProfile.needsAstc&&o.add(`has_sampler_astc_decode_mode`)}),a.delete(`sysmem`),a.delete(`nobin`),a.delete(`flushall`),a.delete(`nolrz`),{name:`Turnip A830 الموحّد (${t.length} ألعاب NSP)`,description:`تعريف Turnip موحّد يجمع إعدادات وتوافق ${t.length} ألعاب NSP تم التعرف عليها تلقائياً.`,backend:`turnip_a8xx`,dxvkStack:`none`,renderPath:`gmem_forced`,ubwcEnabled:!0,shaderDiskCache:!0,asyncShaderCompile:!0,gpuMaxClkMhz:Math.min(1100,n),gpuMinClkMhz:Math.min(600,r),tdpLimitWatts:Math.min(11.5,Math.round(i*10)/10),thermalCeilingC:46,tuDebugFlags:[...a],vulkanExtensions:[...s],turnip:{..._e,mesaBranch:`turnip_a8xx_exp`,lrzMode:c?`no_fast_clear`:`full_fast_clear`,ubwcVersion:`ubwc_v5`,descriptorMode:`descriptor_buffer`,sliceStrategy:`auto_sliced`,concurrentBinning:!0,highPriorityQueue:!0,compilerThreads:8,shaderCacheMaxGb:12,ir3PreambleOpt:!0,ir3UboPushOpt:!0,ir3Fp16Promotion:!0,ir3BindlessTex:!0,ir3DebugFlags:[],fdDevFeatures:[...o],mesaPatchNotes:`مُخصّص تلقائياً للتعرّف على: ${t.map(e=>e.detectedName).join(`، `)}`}}}function tt(e){let t={schema:`adrenoforge8e-nsp-game-map/v1`,generatedAt:new Date().toISOString(),targetGpu:`Qualcomm Adreno 830 (Snapdragon 8 Elite)`,driverBackend:`Mesa Turnip (libvulkan_freedreno.so)`,totalGames:e.length,profilesByTitleId:Object.fromEntries(e.map(e=>[e.titleId??e.filename,{name:e.detectedName,engine:e.detectedEngine,packageKind:e.packageKind,gpuMaxClkMhz:e.recommendedProfile.gpuMaxClkMhz,gpuMinClkMhz:e.recommendedProfile.gpuMinClkMhz,tdpLimitWatts:e.recommendedProfile.tdpLimitWatts,lrzMode:e.recommendedProfile.lrzMode,ubwcVersion:e.recommendedProfile.ubwcVersion,tuDebug:e.recommendedProfile.tuDebugFlags.join(`,`),fdDevFeatures:e.recommendedProfile.fdFeatures.map(e=>`${e}=1`).join(`:`),vulkanExtensions:e.recommendedProfile.vulkanExtensions}]))};return JSON.stringify(t,null,2)}function D(e){if(e<=0)return`0 B`;let t=[`B`,`KB`,`MB`,`GB`],n=0,r=e;for(;r>=1024&&n<t.length-1;)r/=1024,n++;return`${r.toFixed(n>=2?2:0)} ${t[n]}`}var O=[{id:`org.eden.emulator`,title:`Eden / Yuzu / Sudachi`,desc:`ASTC + unaligned_store + 60Hz`,settings:e=>({dxvk:!1,render_res:`1080x2340`,refresh_hz:60,max_clk:Math.max(980,e.max_clk),tdp:8.5})},{id:`com.winlator.cmod`,title:`Winlator / Box64 / GameHub`,desc:`forcecbuf + GPL + Robustness2`,settings:e=>({dxvk:!0,render_res:`1080x2340`,refresh_hz:60,max_clk:e.cooling===`passive`?980:1050,tdp:8.5})},{id:`org.ppsspp.ppsspp`,title:`Dolphin / PPSSPP / NetherSX2`,desc:`820MHz + 6.0W + 120Hz`,settings:()=>({dxvk:!1,refresh_hz:120,max_clk:820,tdp:6})},{id:`generic`,title:`ملف عام متوازن`,desc:`ضبط قياسي لجميع الألعاب`,settings:()=>({dxvk:!0,render_res:`1080x2340`,refresh_hz:120,max_clk:960,tdp:8.5})}];function nt({config:e,onChange:t,plan:n,nspGames:r,onNspGamesChange:i}){let a=h.useRef(null),[o,s]=h.useState(null),[c,l]=h.useState(null),u=async e=>{if(!e||e.length===0)return;s(null);let t=[];for(let n of Array.from(e))try{let e=await n.slice(0,Math.min(n.size,65536)).arrayBuffer();t.push(E(e,n.name,n.size))}catch{s(`تعذرت قراءة ترويسة الملف: ${n.name}`)}t.length>0&&i([...r,...t])};return w.jsxs(`div`,{className:`space-y-8`,children:[w.jsxs(`section`,{className:`space-y-2 border-b border-white/10 pb-6`,children:[w.jsx(`h1`,{className:`text-2xl font-bold text-[#F1F5F9]`,children:`ملفات المحاكيات التلقائية ومحلل NSP`}),w.jsxs(`p`,{className:`text-sm text-[#94A3B8] max-w-2xl leading-relaxed`,children:[`يختار `,w.jsx(`span`,{className:`font-mono text-[#CBD5E1]`,dir:`ltr`,children:`libadrenoforge_icd.so`}),` هذا الملف تلقائياً عند التشغيل من `,w.jsx(`span`,{className:`font-mono text-[#CBD5E1]`,dir:`ltr`,children:`/proc/self/cmdline`}),`. ويمكنك فحص ترويسات `,w.jsx(`span`,{className:`font-mono`,dir:`ltr`,children:`.nsp`}),` محلياً داخل المتصفح (أول 64 KB فقط بدون رفع الملفات).`]})]}),w.jsxs(`section`,{className:`space-y-3`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:`اختر محاكياً لتطبيق ملفه على الإعدادات`}),w.jsx(`div`,{className:`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3`,children:O.map(n=>{let r=e.app===n.id;return w.jsxs(`button`,{type:`button`,onClick:()=>t({app:n.id,...n.settings(e)}),className:`text-right rounded-xl border p-4 space-y-1.5 transition-colors cursor-pointer ${r?`border-[#3B82F6] bg-[#172554]/45`:`border-white/10 bg-[#111722] hover:border-white/25`}`,children:[w.jsx(`p`,{className:`text-sm font-semibold text-[#F1F5F9] truncate`,children:n.title}),w.jsx(`p`,{className:`text-xs text-[#94A3B8] font-mono truncate`,dir:`ltr`,children:n.desc})]},n.id)})}),n?.env&&w.jsxs(`div`,{className:`rounded-xl border border-white/10 bg-[#111722] p-5 space-y-2`,children:[w.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-2 text-xs`,children:[w.jsx(`span`,{className:`text-[#CBD5E1]`,children:`المتغيرات المطبّقة للمحاكي النشط`}),w.jsxs(`span`,{className:`font-mono text-[#94A3B8]`,dir:`ltr`,children:[`profile=`,n.matchedProfile??`generic`,` · detected=`,n.detectedApp??`generic`]})]}),w.jsx(`pre`,{className:`font-mono text-xs text-[#93C5FD] overflow-x-auto leading-relaxed bg-[#0A0F18] rounded-lg p-4`,dir:`ltr`,children:`TU_DEBUG="${n.env.TU_DEBUG??``}"
FD_DEV_FEATURES="${n.env.FD_DEV_FEATURES??``}"
MESA_SHADER_CACHE_MAX_SIZE="${n.env.MESA_SHADER_CACHE_MAX_SIZE??``}"
AF_DISPLAY_MODE="${n.env.AF_DISPLAY_MODE??``}"
AF_CPU_ISA="${n.env.AF_CPU_ISA??``}"`})]})]}),w.jsxs(`section`,{className:`rounded-xl border border-white/10 bg-[#111722] p-6 space-y-5`,children:[w.jsxs(`div`,{className:`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4`,children:[w.jsxs(`div`,{className:`space-y-1`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:`محلل ترويسات PFS0 لملفات .nsp`}),w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`يستخرج Title ID ونوع الحزمة ويطابقها لبناء إعداد Turnip موحّد لكل مكتبتك.`})]}),w.jsxs(`div`,{className:`flex items-center gap-2 shrink-0`,children:[w.jsx(`input`,{ref:a,type:`file`,accept:`.nsp,.nsz`,multiple:!0,className:`hidden`,onChange:e=>u(e.target.files)}),w.jsxs(`button`,{type:`button`,onClick:()=>a.current?.click(),className:`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap cursor-pointer`,children:[w.jsx(te,{className:`w-3.5 h-3.5`}),w.jsx(`span`,{children:`اختيار ملفات .nsp`})]}),w.jsx(`button`,{type:`button`,onClick:()=>i(Ee()),className:`px-3 py-2 text-xs font-medium rounded-lg border border-white/15 bg-[#161F2E] text-[#CBD5E1] hover:text-white transition-colors whitespace-nowrap cursor-pointer`,children:`تجربة بعينة`})]})]}),o&&w.jsx(`p`,{className:`text-xs text-[#FCA5A5]`,children:o}),c&&w.jsx(`p`,{className:`text-xs text-[#86EFAC]`,children:c}),r.length===0?w.jsxs(`div`,{className:`rounded-lg border border-dashed border-white/15 bg-[#0A0F18] py-10 px-4 text-center space-y-2`,children:[w.jsx(`p`,{className:`text-sm text-[#CBD5E1]`,children:`لم تُضَف ملفات بعد`}),w.jsxs(`p`,{className:`text-xs text-[#64748B]`,children:[`اختر ملفات `,w.jsx(`span`,{dir:`ltr`,children:`.nsp`}),` من جهازك أو اضغط «تجربة بعينة» لفحص الترويسة وبناء ملف موحّد.`]})]}):w.jsxs(`div`,{className:`space-y-4`,children:[w.jsx(`div`,{className:`overflow-x-auto`,children:w.jsxs(`table`,{className:`w-full text-xs text-right`,children:[w.jsx(`thead`,{className:`border-b border-white/10 text-[#94A3B8]`,children:w.jsxs(`tr`,{children:[w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`اللعبة`}),w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`Title ID`}),w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`النوع`}),w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`الحجم`}),w.jsx(`th`,{className:`py-2.5 px-2 font-medium`,children:`التردد`}),w.jsx(`th`,{className:`py-2.5 px-2 font-medium`})]})}),w.jsx(`tbody`,{className:`divide-y divide-white/5`,children:r.map(e=>w.jsxs(`tr`,{className:`hover:bg-white/[0.02]`,children:[w.jsxs(`td`,{className:`py-3 px-2 text-[#F1F5F9] font-medium`,children:[e.detectedName,w.jsx(`span`,{className:`block text-[11px] text-[#64748B] font-normal`,children:e.detectedEngine})]}),w.jsx(`td`,{className:`py-3 px-2 font-mono text-[#94A3B8]`,dir:`ltr`,children:e.titleId??`—`}),w.jsx(`td`,{className:`py-3 px-2 text-[#CBD5E1]`,children:e.packageKindLabel}),w.jsx(`td`,{className:`py-3 px-2 font-mono tabular-nums text-[#94A3B8]`,dir:`ltr`,children:D(e.fileSizeBytes)}),w.jsxs(`td`,{className:`py-3 px-2 font-mono tabular-nums text-[#E6EDF3]`,dir:`ltr`,children:[e.recommendedProfile.gpuMaxClkMhz,` MHz`]}),w.jsx(`td`,{className:`py-3 px-2 text-left`,children:w.jsx(`button`,{type:`button`,onClick:()=>i(r.filter(t=>t.id!==e.id)),"aria-label":`حذف`,className:`p-1.5 text-[#64748B] hover:text-[#FCA5A5] transition-colors cursor-pointer`,children:w.jsx(ee,{className:`w-3.5 h-3.5`})})})]},e.id))})]})}),w.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10`,children:[w.jsxs(`p`,{className:`text-xs text-[#94A3B8]`,children:[r.length,` ملف مفحوص · يتم الدمج دون أي تعطيل لمسار GMEM أو UBWC v5`]}),w.jsx(`button`,{type:`button`,onClick:()=>{let e=et(be,r);e.gpuMaxClkMhz&&(t({app:`org.eden.emulator`,max_clk:Math.min(1100,e.gpuMaxClkMhz),min_clk:Math.max(220,e.gpuMinClkMhz??320),tdp:e.tdpLimitWatts??8.5,dxvk:!1,refresh_hz:60}),l(`تم دمج متطلبات ${r.length} لعبة وتحديث إعدادات Switch في المحرك.`))},className:`px-4 py-2 text-xs font-medium rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap cursor-pointer`,children:`تطبيق الإعداد الموحّد على المحرك`})]})]})]})]})}function rt({config:e,onChange:t,plan:n,probe:r,loading:i,onRefreshProbe:a,nativeSpecs:o}){let s=!!C(),c=n?Object.entries(n.deviceFields):[];return w.jsxs(`div`,{className:`space-y-8`,children:[w.jsxs(`section`,{className:`flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-white/10 pb-6`,children:[w.jsxs(`div`,{className:`space-y-2 max-w-2xl`,children:[w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,dir:`ltr`,children:`SM8750 · ARMv8.7-A (no SVE) · Adreno (TM) 830 V@0800.64.8`}),w.jsx(`h1`,{className:`text-2xl sm:text-3xl font-bold text-[#F1F5F9] tracking-tight`,style:{textWrap:`balance`},children:`خطة ضبط التعريف وتوزيع الأنوية الثمانية`}),w.jsxs(`p`,{className:`text-sm text-[#94A3B8] leading-relaxed`,children:[`كل قيمة هنا تُرسَل مباشرة إلى أداة `,w.jsx(`span`,{className:`font-mono text-[#CBD5E1]`,dir:`ltr`,children:`adrenoforge_cli`}),` المبنية بلغة C11 للتحقق من التعارضات وتوليد خطة الأنوية ومتغيرات Turnip. التطبيق لا يغيّر تعريف كرت الشاشة بنفسه، بل يولّد ملفات الإعداد.`]})]}),w.jsxs(`button`,{type:`button`,onClick:a,disabled:i,className:`inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-white/15 bg-[#161F2E] text-[#E6EDF3] hover:bg-[#1E2A3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50`,children:[w.jsx(b,{className:`w-4 h-4 ${i?`animate-spin`:``}`}),w.jsx(`span`,{children:`تحديث القراءة الحية`})]})]}),o&&w.jsxs(`section`,{className:`rounded-xl border border-[#3B82F6]/30 bg-[#111722] p-5 space-y-1.5`,children:[w.jsx(`h2`,{className:`text-sm font-semibold text-[#F1F5F9]`,children:`قراءة مباشرة من جسر Android APK`}),w.jsx(`p`,{className:`font-mono text-xs text-[#93C5FD] break-all`,dir:`ltr`,children:o})]}),w.jsxs(`section`,{className:`grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4`,children:[w.jsxs(`div`,{className:`rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0`,children:[w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`الأنوية النشطة`}),w.jsx(`p`,{className:`text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap`,dir:`ltr`,children:n?`${n.activeCpuCores}/8`:`—`}),w.jsx(`p`,{className:`text-[11px] sm:text-xs text-[#64748B] truncate`,dir:`ltr`,children:`Oryon Phoenix L + M`})]}),w.jsxs(`div`,{className:`rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0`,children:[w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`سقف كاش المظللات`}),w.jsx(`p`,{className:`text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap`,dir:`ltr`,children:n?.env.MESA_SHADER_CACHE_MAX_SIZE??`${e.cache_gb}G`}),w.jsx(`p`,{className:`text-[11px] sm:text-xs text-[#64748B] truncate`,children:`حماية f2fs و ZRAM`})]}),w.jsxs(`div`,{className:`rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0`,children:[w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`دقة العرض والتحديث`}),w.jsx(`p`,{className:`text-sm sm:text-xl font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap`,dir:`ltr`,children:n?.env.AF_DISPLAY_MODE??`${e.render_res}@${e.refresh_hz}`}),w.jsx(`p`,{className:`text-[11px] sm:text-xs text-[#64748B] truncate`,dir:`ltr`,children:`LTPO · HDR10+`})]}),w.jsxs(`div`,{className:`rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0`,children:[w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`توزيع مقترح (تقدير)`}),w.jsx(`p`,{className:`text-sm sm:text-lg font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap`,dir:`ltr`,children:n?`${n.cpuSharePct}% · ${n.gpuSharePct}% · ${n.npuSharePct}%`:`—`}),w.jsx(`p`,{className:`text-[11px] sm:text-xs text-[#64748B] truncate`,dir:`ltr`,children:`CPU · GPU · NPU`})]})]}),w.jsxs(`section`,{className:`grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch`,children:[w.jsxs(`div`,{className:`lg:col-span-5 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-5`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:`إعدادات التعريف التشغيلية`}),w.jsxs(`div`,{className:`space-y-4`,children:[w.jsxs(`div`,{className:`space-y-2`,children:[w.jsx(`label`,{className:`text-xs text-[#94A3B8] block`,children:`محرك الرسوميات الخلفي`}),w.jsx(`div`,{className:`grid grid-cols-3 gap-1.5 p-1 bg-[#0A0F18] rounded-lg`,children:[[`turnip`,`Turnip 8xx`],[`qualcomm`,`Qualcomm`],[`zink`,`Hybrid Zink`]].map(([n,r])=>w.jsx(`button`,{type:`button`,onClick:()=>t({backend:n}),className:`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${e.backend===n?`bg-[#2563EB] text-white`:`text-[#94A3B8] hover:text-white`}`,children:r},n))})]}),w.jsxs(`div`,{className:`space-y-2`,children:[w.jsx(`label`,{className:`text-xs text-[#94A3B8] block`,children:`نظام التبريد`}),w.jsx(`div`,{className:`grid grid-cols-3 gap-1.5 p-1 bg-[#0A0F18] rounded-lg`,children:[[`passive`,`سلبي`],[`fan`,`مروحة هواء`],[`tec`,`مبرد TEC`]].map(([n,r])=>w.jsx(`button`,{type:`button`,onClick:()=>t({cooling:n}),className:`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${e.cooling===n?`bg-[#2563EB] text-white`:`text-[#94A3B8] hover:text-white`}`,children:r},n))})]}),w.jsxs(`div`,{className:`space-y-2`,children:[w.jsxs(`div`,{className:`flex items-center justify-between text-xs`,children:[w.jsx(`span`,{className:`text-[#94A3B8]`,children:`أقصى تردد لـ GPU`}),w.jsxs(`span`,{className:`font-mono tabular-nums text-[#E6EDF3]`,dir:`ltr`,children:[e.max_clk,` MHz`]})]}),w.jsx(`input`,{type:`range`,min:520,max:1100,step:20,value:e.max_clk,onChange:e=>t({max_clk:Number(e.target.value)}),className:`eng-slider w-full bg-white/10`})]}),w.jsxs(`div`,{className:`space-y-2`,children:[w.jsxs(`div`,{className:`flex items-center justify-between text-xs`,children:[w.jsx(`span`,{className:`text-[#94A3B8]`,children:`حد الطاقة الحراري TDP`}),w.jsxs(`span`,{className:`font-mono tabular-nums text-[#E6EDF3]`,dir:`ltr`,children:[e.tdp.toFixed(1),` W`]})]}),w.jsx(`input`,{type:`range`,min:4.5,max:14,step:.5,value:e.tdp,onChange:e=>t({tdp:Number(e.target.value)}),className:`eng-slider w-full bg-white/10`})]}),w.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[w.jsxs(`label`,{className:`space-y-1.5 text-xs`,children:[w.jsx(`span`,{className:`text-[#94A3B8] block`,children:`دقة العرض`}),w.jsxs(`select`,{value:e.render_res,onChange:e=>t({render_res:e.target.value}),className:`w-full rounded-lg border border-white/15 bg-[#0A0F18] px-3 py-2 text-xs text-[#E6EDF3] font-mono focus:outline-none focus:border-[#3B82F6]`,dir:`ltr`,children:[w.jsx(`option`,{value:`1440x3120`,children:`1440x3120`}),w.jsx(`option`,{value:`1080x2340`,children:`1080x2340`}),w.jsx(`option`,{value:`720x1560`,children:`720x1560`})]})]}),w.jsxs(`label`,{className:`space-y-1.5 text-xs`,children:[w.jsx(`span`,{className:`text-[#94A3B8] block`,children:`معدل التحديث LTPO`}),w.jsx(`select`,{value:e.refresh_hz,onChange:e=>t({refresh_hz:Number(e.target.value)}),className:`w-full rounded-lg border border-white/15 bg-[#0A0F18] px-3 py-2 text-xs text-[#E6EDF3] font-mono focus:outline-none focus:border-[#3B82F6]`,dir:`ltr`,children:[120,80,60,48,30,24,10].map(e=>w.jsxs(`option`,{value:e,children:[e,` Hz`]},e))})]})]}),w.jsx(`div`,{className:`grid grid-cols-2 gap-2.5 pt-1 text-xs`,children:[[`zram_safe`,`حماية ZRAM (lzo-rle)`],[`hdr`,`تلميحات HDR10+`],[`audio_ll`,`صوت 48kHz / 144f`],[`hw_video`,`فيديو عتادي AV1/HEVC`],[`npu`,`تفريغ Hexagon NPU`],[`dxvk`,`توافق DXVK / VKD3D`]].map(([n,r])=>w.jsxs(`button`,{type:`button`,onClick:()=>t({[n]:!e[n]}),className:`flex items-center justify-between px-3 py-2.5 rounded-lg border text-right transition-colors cursor-pointer ${e[n]?`border-[#3B82F6]/50 bg-[#172554]/45 text-[#E6EDF3]`:`border-white/10 bg-[#0A0F18] text-[#64748B] hover:text-[#CBD5E1]`}`,children:[w.jsx(`span`,{className:`truncate`,children:r}),w.jsx(`span`,{className:`font-mono text-[11px] shrink-0 mr-2`,dir:`ltr`,children:e[n]?`ON`:`OFF`})]},n))})]})]}),w.jsxs(`div`,{className:`lg:col-span-7 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-6 flex flex-col justify-between`,children:[w.jsxs(`div`,{className:`space-y-4`,children:[w.jsxs(`div`,{className:`flex items-center justify-between gap-4`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:`خطة الأنوية الثمانية`}),w.jsxs(`span`,{className:`font-mono text-xs text-[#94A3B8] shrink-0`,dir:`ltr`,children:[`mask=`,e.physics_mask,` · `,e.physics_threads,`T`]})]}),w.jsx(`p`,{className:`text-[11px] text-[#64748B]`,children:`النِّسب تقديرية من معادلات ثابتة، وليست قياساً لحمل جهازك.`}),w.jsx(`div`,{className:`divide-y divide-white/5`,children:(n?.cores??[]).map(e=>w.jsxs(`div`,{className:`py-2.5 flex items-center gap-4 text-xs`,children:[w.jsxs(`span`,{className:`font-mono tabular-nums text-[#E6EDF3] w-14 shrink-0`,dir:`ltr`,children:[`CPU`,e.id]}),w.jsxs(`span`,{className:`font-mono tabular-nums text-[#94A3B8] w-28 shrink-0 hidden sm:inline`,dir:`ltr`,children:[e.minMhz,`–`,e.maxMhz,` MHz`]}),w.jsx(`div`,{className:`flex-1 h-2 bg-[#0A0F18] rounded-full overflow-hidden`,children:w.jsx(`div`,{className:`h-full bg-[#3B82F6] transition-transform origin-left`,style:{width:`${Math.min(100,e.loadPct)}%`}})}),w.jsxs(`span`,{className:`font-mono tabular-nums text-[#E6EDF3] w-10 text-left shrink-0`,dir:`ltr`,children:[e.loadPct,`%`]}),w.jsx(`span`,{className:`text-[#94A3B8] w-36 truncate hidden md:inline`,dir:`ltr`,children:e.role})]},e.id))})]}),w.jsxs(`div`,{className:`space-y-3 pt-4 border-t border-white/10`,children:[w.jsxs(`h3`,{className:`text-sm font-medium text-[#CBD5E1]`,children:[`شرائح Adreno 830 الثلاث `,w.jsx(`span`,{dir:`ltr`,className:`inline-block`,children:`(12 MB GMEM)`})]}),w.jsx(`div`,{className:`grid grid-cols-3 gap-3`,children:(n?.slices??[]).map(e=>w.jsxs(`div`,{className:`bg-[#0A0F18] rounded-lg p-3 space-y-1`,children:[w.jsxs(`div`,{className:`flex items-center justify-between text-xs text-[#94A3B8]`,children:[w.jsxs(`span`,{dir:`ltr`,children:[`Slice `,e.id]}),w.jsxs(`span`,{className:`font-mono tabular-nums`,dir:`ltr`,children:[e.gmemMb,` MB`]})]}),w.jsxs(`p`,{className:`font-mono text-lg font-semibold tabular-nums text-[#F1F5F9]`,dir:`ltr`,children:[e.loadPct,`%`]})]},e.id))}),n&&n.fixes.length>0&&w.jsxs(`div`,{className:`pt-2 space-y-1 text-xs text-[#93C5FD]`,children:[w.jsx(`p`,{className:`font-medium`,children:`إصلاحات تلقائية نفّذها المحرك:`}),w.jsx(`p`,{className:`text-[#94A3B8] leading-relaxed`,dir:`ltr`,children:n.fixes.join(` · `)})]})]})]})]}),w.jsxs(`section`,{className:`grid grid-cols-1 lg:grid-cols-12 gap-6`,children:[w.jsxs(`div`,{className:`lg:col-span-8 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:`ملف التوافق المرجعي لجهازك (SM8750)`}),w.jsx(`div`,{className:`divide-y divide-white/5 text-xs`,children:c.map(([e,t])=>w.jsxs(`div`,{className:`py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4`,children:[w.jsx(`span`,{className:`text-[#94A3B8] shrink-0`,dir:`ltr`,children:e}),w.jsx(`span`,{className:`font-mono text-[#E6EDF3] sm:text-left break-words`,dir:`ltr`,children:t})]},e))})]}),w.jsxs(`div`,{className:`lg:col-span-4 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:s?`فحص الجهاز (--probe)`:`فحص الخادم الحي (--probe)`}),w.jsx(`div`,{className:`divide-y divide-white/5 text-xs`,children:r?Object.entries(r.fields).map(([e,t])=>w.jsxs(`div`,{className:`py-2.5 flex items-center justify-between gap-3`,children:[w.jsx(`span`,{className:`text-[#94A3B8] shrink-0`,dir:`ltr`,children:e}),w.jsx(`span`,{className:`font-mono text-[#E6EDF3] text-left truncate`,dir:`ltr`,children:t})]},e)):w.jsx(`p`,{className:`text-[#64748B] py-4`,children:i?`جارٍ قراءة البيانات الحية…`:`لا توجد قراءة بعد.`})}),w.jsx(`p`,{className:`text-[11px] text-[#64748B] leading-relaxed`,children:s?`قراءة من هاتفك. قد يمنع Android بعض القيم (مثل الحرارة) عن التطبيقات العادية.`:`يعرض هذا الفحص حالة بيئة Linux المستضيفة، وليس هاتفك.`})]})]})]})}var it={backend:`turnip`,cooling:`passive`,max_clk:960,min_clk:320,tdp:8.5,physics_mask:`0xFF`,physics_threads:8,cache_gb:4,zram_safe:!0,render_res:`1080x2340`,refresh_hz:120,hdr:!0,audio_ll:!0,hw_video:!0,npu:!0,dxvk:!0,app:`generic`};function at(e,t,n=`application/zip`){let r=C();if(r)return r.saveFile(e,ce(t),n);let i=new Uint8Array(t.byteLength);i.set(t);let a=URL.createObjectURL(new Blob([i],{type:n})),o=document.createElement(`a`);return o.href=a,o.download=e,document.body.appendChild(o),o.click(),o.remove(),URL.revokeObjectURL(a),!0}function ot({config:e,plan:t,artifacts:n,nspGames:r,onExportApk:i,onToast:a}){let o=!!C(),s=(e,t)=>{a(function(e,t){return at(e,new TextEncoder().encode(t),`application/octet-stream`)}(e,t)?`تم حفظ ${e} في مجلد التنزيلات.`:`تعذر حفظ ${e}.`)};return w.jsxs(`div`,{className:`space-y-8`,children:[w.jsxs(`section`,{className:`space-y-2 border-b border-white/10 pb-6`,children:[w.jsx(`h1`,{className:`text-2xl font-bold text-[#F1F5F9]`,children:`الحزم ومشروع تطبيق Android (APK)`}),w.jsxs(`p`,{className:`text-sm text-[#94A3B8] max-w-2xl leading-relaxed`,children:[`حمّل ملفات الإعداد التشغيلية أو مشروع Kotlin/Gradle المجهّز لـ Android 12–15 بمحاذاة `,w.jsx(`span`,{className:`font-mono`,dir:`ltr`,children:`16KB`}),` وجسر قراءة العتاد الحي. ملف `,w.jsx(`span`,{dir:`ltr`,children:`.apk`}),` النهائي يُبنى تلقائياً عبر GitHub Actions أو Android Studio.`]})]}),w.jsxs(`section`,{className:`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4`,children:[w.jsxs(`button`,{type:`button`,onClick:i,className:`text-right rounded-xl border border-[#3B82F6]/50 bg-[#172554]/40 hover:bg-[#172554]/60 p-5 space-y-2 transition-colors cursor-pointer`,children:[w.jsxs(`div`,{className:`flex items-center justify-between text-[#93C5FD]`,children:[w.jsx(`span`,{className:`text-xs font-medium`,children:`مشروع Android كامل`}),w.jsx(v,{className:`w-4 h-4`})]}),w.jsx(`p`,{className:`font-mono text-sm font-semibold text-[#F1F5F9]`,dir:`ltr`,children:`APK Project .zip`}),w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`يُولَّد عند الطلب (Kotlin/Gradle + جسر العتاد)`})]}),w.jsxs(`button`,{type:`button`,onClick:()=>{let n=t?.confText??Object.entries(e).filter(([e])=>e!==`app`).map(([e,t])=>`${e}=${typeof t==`boolean`?+!!t:t}`).join(`
`)+`
`;s(`adrenoforge.conf`,n)},className:`text-right rounded-xl border border-white/10 bg-[#111722] hover:border-white/25 p-5 space-y-2 transition-colors cursor-pointer`,children:[w.jsxs(`div`,{className:`flex items-center justify-between text-[#CBD5E1]`,children:[w.jsx(`span`,{className:`text-xs font-medium`,children:`إعداد وقت التشغيل`}),w.jsx(v,{className:`w-4 h-4`})]}),w.jsx(`p`,{className:`font-mono text-sm font-semibold text-[#F1F5F9]`,dir:`ltr`,children:`adrenoforge.conf`}),w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,dir:`ltr`,children:`/data/local/tmp/adrenoforge.conf`})]}),w.jsxs(`button`,{type:`button`,onClick:async()=>{try{let{data:t}=await fe(`POST`,`/api/tune-script`,e);if(!t.ok||!t.script)throw Error(t.error);s(`tune-sm8750.sh`,t.script+`
`)}catch{a(`تعذر توليد سكربت الضبط.`)}},className:`text-right rounded-xl border border-white/10 bg-[#111722] hover:border-white/25 p-5 space-y-2 transition-colors cursor-pointer`,children:[w.jsxs(`div`,{className:`flex items-center justify-between text-[#CBD5E1]`,children:[w.jsx(`span`,{className:`text-xs font-medium`,children:`سكربت ADB / Root`}),w.jsx(v,{className:`w-4 h-4`})]}),w.jsx(`p`,{className:`font-mono text-sm font-semibold text-[#F1F5F9]`,dir:`ltr`,children:`tune-sm8750.sh`}),w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`walt · 4473/3532 MHz · KGSL`})]}),w.jsxs(`button`,{type:`button`,onClick:async()=>{try{let{data:t}=await fe(`POST`,`/api/plan`,e),n=Object.entries(t.env??{}).map(([e,t])=>`export ${e}="${t}"`);if(!t.ok||n.length===0)throw Error(t.error);s(`turnip-8elite.env.sh`,`#!/system/bin/sh
`+n.join(`
`)+`
`)}catch{a(`تعذر توليد متغيرات Turnip.`)}},className:`text-right rounded-xl border border-white/10 bg-[#111722] hover:border-white/25 p-5 space-y-2 transition-colors cursor-pointer`,children:[w.jsxs(`div`,{className:`flex items-center justify-between text-[#CBD5E1]`,children:[w.jsx(`span`,{className:`text-xs font-medium`,children:`متغيرات Turnip`}),w.jsx(v,{className:`w-4 h-4`})]}),w.jsx(`p`,{className:`font-mono text-sm font-semibold text-[#F1F5F9]`,dir:`ltr`,children:`turnip-8elite.env.sh`}),w.jsx(`p`,{className:`text-xs text-[#94A3B8]`,children:`TU_DEBUG · FD_DEV_FEATURES · QNN`})]})]}),w.jsxs(`section`,{className:`rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4`,children:[w.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-2`,children:[w.jsx(`h2`,{className:`text-base font-semibold text-[#F1F5F9]`,children:o?`المكتبات المضمّنة في التطبيق (arm64-v8a)`:`المكتبات الثنائية المبنية على الخادم (Linux Host)`}),!o&&w.jsxs(`span`,{className:`text-xs text-[#94A3B8]`,children:[`لنسخة Android `,w.jsx(`span`,{dir:`ltr`,children:`arm64-v8a`}),` تُبنى تلقائياً عبر GitHub Actions`]})]}),w.jsx(`div`,{className:`divide-y divide-white/5 text-xs`,children:n.map(e=>w.jsxs(`div`,{className:`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3`,children:[w.jsxs(`div`,{className:`space-y-0.5 min-w-0 sm:flex-1 sm:text-left`,dir:`ltr`,children:[w.jsx(`p`,{className:`font-mono text-sm text-[#F1F5F9]`,children:e.name}),w.jsx(`p`,{className:`text-[#94A3B8]`,children:e.description})]}),w.jsxs(`div`,{className:`flex items-center gap-4 shrink-0`,children:[w.jsx(`span`,{className:`font-mono tabular-nums text-[#94A3B8]`,dir:`ltr`,children:D(e.sizeBytes)}),e.downloadUrl&&w.jsxs(`a`,{href:e.downloadUrl,className:`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-[#161F2E] text-[#E6EDF3] hover:bg-[#1E2A3E] transition-colors whitespace-nowrap`,children:[w.jsx(v,{className:`w-3.5 h-3.5`}),w.jsx(`span`,{children:`تنزيل`})]})]})]},e.name))})]})]})}function st(e){return Math.round(e*1e6)}function ct(e){let t=ye[e.backend],n=ve(e),r=ge(e),i=[...e.tuDebugFlags];n.highPriorityQueue&&!i.includes(`hiprio`)&&i.push(`hiprio`);let a=e.asyncShaderCompile?`1`:`0`,o=n.fdDevFeatures.map(e=>`${e}=1`);n.ubwcVersion===`disabled`&&o.push(`disable_ubwc=1`),n.lrzMode===`disabled`&&o.push(`disable_lrz=1`);let s=[...n.ir3DebugFlags];!n.ir3PreambleOpt&&!s.includes(`nopreamble`)&&s.push(`nopreamble`),!n.ir3UboPushOpt&&!s.includes(`nouboopt`)&&s.push(`nouboopt`),!n.ir3Fp16Promotion&&!s.includes(`nofp16`)&&s.push(`nofp16`);let c=[`dxgi.maxFrameRate=${e.maxFpsCap}`,`d3d11.maxFeatureLevel=12_1`,`dxvk.numCompilerThreads=${n.compilerThreads}`,`d3d11.invariantPosition=${n.dxvkInvariantPosition?`True`:`False`}`,`dxgi.enableDummyCompositionSwapchain=False`],l=[`#!/usr/bin/env bash`,`# ===================================================================`,`# AdrenoForge 8E — Ultra-Tuned Mesa Turnip A830 GPU Environment`,`# Profile     : ${e.name} (v${e.version})`,`# Author      : ${e.author}`,`# Backend     : ${t.name}`,`# Mesa Branch : ${n.mesaBranch} | Slice: ${n.sliceStrategy} | UBWC: ${n.ubwcVersion}`,`# ===================================================================`,``,`export ADRENO_DRIVER_PROFILE="${e.name}"`,`export MESA_LOADER_DRIVER_OVERRIDE="${e.backend===`hybrid_zink`?`zink`:`kgsl`}"`,`export TU_DEBUG="${i.join(`,`)||`gmem`}"`,`export FD_DEV_FEATURES="${o.join(`:`)}"`,`export IR3_SHADER_DEBUG="${s.join(`,`)}"`,`export TU_BREADCRUMBS="${n.tuBreadcrumbs?`1`:`0`}"`,`export MESA_VK_WSI_PRESENT_MODE="${e.presentMode}"`,`export MESA_SHADER_CACHE_DISABLE="${e.shaderDiskCache?`false`:`true`}"`,`export MESA_SHADER_CACHE_MAX_SIZE="${n.shaderCacheMaxGb}G"`,`export MESA_GL_VERSION_OVERRIDE="4.6COMPAT"`,`export MESA_GLES_VERSION_OVERRIDE="3.2"`,``,`# Adreno 830 Turnip Subsystem Directives`,`export TU_LRZ_MODE="${n.lrzMode}"`,`export TU_DESCRIPTOR_MODE="${n.descriptorMode}"`,`export TU_UBWC_PROFILE="${n.ubwcVersion}"`,`export TU_SLICE_STRATEGY="${n.sliceStrategy}"`,`export TU_CONCURRENT_BINNING="${n.concurrentBinning?`1`:`0`}"`,`export TU_VRS_TIER="${n.vrsTier}"`,`export IR3_BINDLESS_TEX="${n.ir3BindlessTex?`1`:`0`}"`,``,`# Vulkan Extension Overrides`,`export ADRENO_VK_EXT_LIST="${e.vulkanExtensions.join(`,`)}"`,e.vulkanExtensions.includes(`VK_EXT_descriptor_buffer`)?`export TU_ENABLE_DESCRIPTOR_BUFFER="1"`:`export TU_ENABLE_DESCRIPTOR_BUFFER="0"`,``,`# DXVK / VKD3D Translation Layer`,`export DXVK_ASYNC="${a}"`,`export DXVK_STATE_CACHE="${e.shaderDiskCache?`1`:`0`}"`,`export DXVK_FRAME_RATE="${e.maxFpsCap}"`,`export DXVK_CONFIG="${c.join(`;`)}"`,e.dxvkStack===`vkd3d_proton_2_13`?`export VKD3D_CONFIG="dxr11,descriptor_heap${e.vulkanExtensions.includes(`VK_KHR_ray_query`)?``:`,nodxr`}"`:`export VKD3D_CONFIG="nodxr"`,e.dxvkStack===`vkd3d_proton_2_13`?`export VKD3D_FEATURE_LEVEL="12_2"`:`# VKD3D stack inactive`,'export VKD3D_SHADER_CACHE_PATH="${HOME}/.cache/vkd3d_a830"',e.backend===`hybrid_zink`?`export ZINK_DESCRIPTORS="lazy"`:`# Zink inactive`,``,`# Heterogeneous Scheduler (CPU Physics / GPU Graphics / NPU Hexagon HTP)`,`export ADRENO_HETERO_PHYSICS="${r.physicsTarget}"`,`export CPU_PHYSICS_THREADS="${r.physicsThreads}"`,`export CPU_PHYSICS_AFFINITY="${r.physicsAffinityMask}"`,`export CPU_ALL_CORES_BALANCE="${r.physicsAffinityMask===`0xFF`&&r.physicsThreads===8?`1`:`0`}"`,`export OMP_NUM_THREADS="${r.physicsThreads}"`,`export MESA_GLTHREAD="true"`,`export GPU_RENDER_ISOLATION="${r.gpuRenderIsolation?`1`:`0`}"`,`export QNN_HTP_ENABLE="${r.npuUpscaling||r.npuFrameAssist||r.npuShaderPrefetch||r.npuAudioSpatial||r.npuThermalGovernor?`1`:`0`}"`,`export QNN_PRECISION="${r.npuPrecision}"`,`export QNN_UPSCALING="${r.npuUpscaling?`1`:`0`}"`,`export QNN_FRAME_ASSIST="${r.npuFrameAssist?`1`:`0`}"`,`export QNN_SHADER_PREFETCH="${r.npuShaderPrefetch?`1`:`0`}"`,`export QNN_AUDIO_DSP="${r.npuAudioSpatial?`1`:`0`}"`,`export QNN_THERMAL_AI="${r.npuThermalGovernor?`1`:`0`}"`,``,`# Target Anisotropy: ${e.anisotropicFilter}x | Resolution Scale: ${e.resolutionScale.toFixed(2)}x`];return e.customEnvPairs.trim()&&(l.push(``,`# Custom User Environment Pairs`),e.customEnvPairs.split(`
`).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`#`)&&e.includes(`=`)).forEach(e=>{l.push(`export ${e}`)})),l.push(``,`echo "[AdrenoForge 8E] Turnip A830 ultra environment loaded."`,``),l.join(`
`)}function lt(e){let t=ge(e),n=st(e.gpuMaxClkMhz),r=st(e.gpuMinClkMhz),i=e.gpuMaxClkMhz>=1050?0:e.gpuMaxClkMhz>=920?1:e.gpuMaxClkMhz>=780?2:3;return[`#!/system/bin/sh`,`# ===================================================================`,`# AdrenoForge 8E — Android Root / Magisk / KernelSU KGSL GPU Tuner`,`# Target SoC : Qualcomm Snapdragon 8 Elite (SM8750 / Adreno 830)`,`# Profile    : ${e.name} (v${e.version})`,`# Safety     : Checks node existence & writability before applying.`,`# Usage      : su -c "sh kgsl-adreno830-tune.sh" (or place in service.d)`,`# ===================================================================`,``,`KGSL="/sys/class/kgsl/kgsl-3d0"`,`DEVFREQ="$KGSL/devfreq"`,``,`write_node() {`,`  NODE="$1"`,`  VAL="$2"`,`  if [ -e "$NODE" ]; then`,`    chmod 644 "$NODE" 2>/dev/null`,`    echo "$VAL" > "$NODE" 2>/dev/null && echo "OK: $NODE -> $VAL" || echo "SKIP: $NODE"`,`  else`,`    echo "MISSING: $NODE"`,`  fi`,`}`,``,`if [ "$(id -u)" -ne 0 ]; then`,`  echo "ERROR: Root privileges required to write KGSL sysfs nodes."`,`  exit 1`,`fi`,``,`# 1. GPU Clock Bounds (Hz)`,`write_node "$KGSL/max_gpuclk" "${n}"`,`write_node "$DEVFREQ/max_freq" "${n}"`,`write_node "$DEVFREQ/min_freq" "${r}"`,``,`# 2. Governor & Power Level`,`write_node "$DEVFREQ/governor" "${e.gpuGovernor}"`,`write_node "$KGSL/default_pwrlevel" "${i}"`,`write_node "$KGSL/adrenoboost" "${e.adrenoBoostLevel}"`,``,`# 3. Bus / Clock / Power Rail Locks`,`write_node "$KGSL/force_bus_on" "${+!!e.forceBusOn}"`,`write_node "$KGSL/force_clk_on" "${+!!e.forceClkOn}"`,`write_node "$KGSL/force_rail_on" "${+!!e.forceRailOn}"`,``,`# 4. Thermal Guard & Power Ceiling`,`# Target Thermal Ceiling: ${e.thermalCeilingC}C | TDP Budget: ${e.tdpLimitWatts.toFixed(1)}W`,`write_node "$KGSL/throttling" "${e.coolingMode===`tec_peltier`&&e.thermalCurve===`cooler_unlocked`?0:1}"`,``,`# 5. Bypass Charging (if kernel supports battery bypass)`,e.bypassCharging?`write_node "/sys/class/power_supply/battery/charging_enabled" "0"`:`# Bypass charging disabled in profile`,``,`# 6. Heterogeneous CPU Physics Affinity Helper (Oryon V2 — All-Core Ready)`,`# Active Mask: ${t.physicsAffinityMask} (${t.physicsAffinityMask===`0xFF`?`All 8 Cores: 2 Prime + 6 Perf`:`${t.physicsThreads} threads`})`,`# Usage: pin_physics_pid <game_pid>`,`pin_physics_pid() {`,`  PID="$1"`,`  if [ -n "$PID" ] && command -v taskset >/dev/null 2>&1; then`,`    taskset -a -p ${t.physicsAffinityMask} "$PID" && echo "OK: Pinned PID $PID across mask ${t.physicsAffinityMask} (${t.physicsThreads} threads)"`,`  fi`,`}`,``,`echo "[AdrenoForge 8E] Applied Adreno 830 tuning profile."`,``].join(`
`)}function ut(e){let t=ye[e.backend],n=ve(e),r=ge(e),i={schemaVersion:1,name:e.name,description:`${e.description} | Turnip ${n.mesaBranch} · ${n.ubwcVersion} · LRZ:${n.lrzMode} · Max ${e.gpuMaxClkMhz}MHz`,author:e.author,packageVersion:`1`,vendor:t.vendor,driverVersion:e.version,minApi:31,libraryName:t.libraryName,targetChipset:`SM8750-AB / Adreno 830`,adrenoForgeMeta:{backend:e.backend,gpuMaxClkMhz:e.gpuMaxClkMhz,gpuMinClkMhz:e.gpuMinClkMhz,tdpLimitWatts:e.tdpLimitWatts,thermalCeilingC:e.thermalCeilingC,ubwcEnabled:e.ubwcEnabled,dxvkStack:e.dxvkStack,vulkanExtensions:e.vulkanExtensions,tuDebugFlags:e.tuDebugFlags,turnip:n,hetero:r}};return JSON.stringify(i,null,2)}var dt=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;dt[e]=t>>>0}function ft(e){let t=0xffffffff;for(let n=0;n<e.length;n++)t=dt[(t^e[n])&255]^t>>>8;return(t^0xffffffff)>>>0}function pt(e){let t=new TextEncoder,n=[],r=[],i=0;for(let a of e){let e=t.encode(a.name),o=t.encode(a.content),s=ft(o),c=o.length,l=new Uint8Array(30+e.length),u=new DataView(l.buffer);u.setUint32(0,67324752,!0),u.setUint16(4,20,!0),u.setUint16(6,2048,!0),u.setUint16(8,0,!0),u.setUint16(10,0,!0),u.setUint16(12,21537,!0),u.setUint32(14,s,!0),u.setUint32(18,c,!0),u.setUint32(22,c,!0),u.setUint16(26,e.length,!0),u.setUint16(28,0,!0),l.set(e,30),n.push(l,o);let d=new Uint8Array(46+e.length),f=new DataView(d.buffer);f.setUint32(0,33639248,!0),f.setUint16(4,20,!0),f.setUint16(6,20,!0),f.setUint16(8,2048,!0),f.setUint16(10,0,!0),f.setUint16(12,0,!0),f.setUint16(14,21537,!0),f.setUint32(16,s,!0),f.setUint32(20,c,!0),f.setUint32(24,c,!0),f.setUint16(28,e.length,!0),f.setUint16(30,0,!0),f.setUint16(32,0,!0),f.setUint16(34,0,!0),f.setUint16(36,0,!0),f.setUint32(38,0,!0),f.setUint32(42,i,!0),d.set(e,46),r.push(d),i+=l.length+o.length}let a=r.reduce((e,t)=>e+t.length,0),o=new Uint8Array(22),s=new DataView(o.buffer);s.setUint32(0,0x6054b50,!0),s.setUint16(4,0,!0),s.setUint16(6,0,!0),s.setUint16(8,e.length,!0),s.setUint16(10,e.length,!0),s.setUint32(12,a,!0),s.setUint32(16,i,!0),s.setUint16(20,0,!0);let c=i+a+o.length,l=new Uint8Array(c),u=0;for(let e of n)l.set(e,u),u+=e.length;for(let e of r)l.set(e,u),u+=e.length;return l.set(o,u),l}var mt=`com.adrenoforge.elite`;function ht(e,t=[],n={}){let r=[{filename:`.github/workflows/build-apk.yml`,language:`text`,label:`build-apk.yml`,description:`بناء المكتبات الأصلية ثم APK عبر GitHub Actions.`,content:`name: Build AdrenoForge 8E APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3
        with:
          packages: 'platform-tools build-tools;35.0.0 platforms;android-35 build-tools;34.0.0 platforms;android-34'

      - name: Setup Android NDK r27c
        uses: nttld/setup-ndk@v1
        id: ndk
        with:
          ndk-version: r27c
          add-to-path: false

      - name: Build native libraries and CLI
        env:
          ANDROID_NDK_HOME: \${{ steps.ndk.outputs.ndk-path }}
        run: |
          bash native/build-so-android.sh
          mkdir -p app/src/main/jniLibs/arm64-v8a
          cp native/build/android-arm64/*.so app/src/main/jniLibs/arm64-v8a/
          cp native/build/android-arm64/adrenoforge_cli app/src/main/jniLibs/arm64-v8a/libadrenoforge_cli.so

      - name: Generate Gradle Wrapper & Build Debug APK
        run: |
          gradle wrapper --gradle-version 8.10.2
          chmod +x gradlew
          ./gradlew assembleDebug --no-daemon

      - name: Upload AdrenoForge 8E APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: AdrenoForge8E-arm64-debug-apk
          path: app/build/outputs/apk/debug/*.apk
`},{filename:`app/src/main/assets/driver/meta.json`,language:`json`,label:`assets/meta.json`,description:`بيانات التعريف النشط المضمّنة داخل التطبيق.`,content:ut(e)},{filename:`app/src/main/assets/driver/turnip-8elite.env.sh`,language:`bash`,label:`assets/turnip.env.sh`,description:`إعدادات Turnip وجميع الأنوية وNPU المضمّنة داخل حزمة APK.`,content:ct(e)},{filename:`app/src/main/assets/driver/adrenoforge.conf`,language:`text`,label:`assets/adrenoforge.conf`,description:`ملف الضبط التشغيلي المعتمد لـ libadrenoforge_icd.so (SM8750 · ARMv8.7-A بدون SVE).`,content:[`backend=turnip`,`cooling=${e.coolingMode===`tec_peltier`?`tec`:e.coolingMode===`air_fan`?`fan`:`passive`}`,`max_clk=${e.gpuMaxClkMhz}`,`min_clk=${e.gpuMinClkMhz}`,`tdp=${e.tdpLimitWatts}`,`physics_mask=${ge(e).physicsAffinityMask}`,`physics_threads=${ge(e).physicsThreads}`,`cache_gb=${ve(e).shaderCacheMaxGb}`,`zram_safe=1`,`render_res=1080x2340`,`refresh_hz=120`,`hdr=1`,`audio_ll=1`,`hw_video=1`,`npu=1`,`dxvk=${e.dxvkStack===`none`?0:1}`,``].join(`
`)},{filename:`app/src/main/assets/driver/kgsl-adreno830-tune.sh`,language:`bash`,label:`assets/kgsl-tune.sh`,description:`سكربت ضبط KGSL وربط جميع الأنوية (0xFF) المضمّن داخل حزمة APK.`,content:lt(e)},{filename:`README-APK-AR.txt`,language:`text`,label:`README-APK-AR.txt`,description:`دليل عربي واضح لطرق استخراج ملف .apk النهائي وتثبيته.`,content:function(e){let t=ge(e);return`مشروع تطبيق Android (APK) — AdrenoForge 8E
================================================
الحزمة: ${mt}
المعالج المستهدف: Snapdragon 8 Elite (ARM64 / API 31-35)
توزيع الأنوية النشط: قناع ${t.physicsAffinityMask} (${t.physicsThreads} خيوط — جميع الأنوية الثمانية عند 0xFF)

ملاحظة هامة وصادقة:
هذه المنصة (بيئة ويب) لا تستطيع إنتاج ملف .apk ثنائي موقّع مباشرةً داخل المتصفح.
بدلاً من ذلك، يضم هذا الأرشيف مشروع Android Kotlin / Gradle كامل وجاهز لإنتاج ملف APK حقيقي بـ 3 طرق سهلة:

الطريقة 1 (الأسهل — بدون تثبيت Android Studio):
1. أنشئ مستودعاً جديداً على GitHub وارفع محتويات هذا الأرشيف إليه.
2. افتح تبويب Actions في المستودع وشغّل "Build AdrenoForge 8E APK".
3. خلال دقيقتين تقريباً سيظهر لك ملف AdrenoForge8E-arm64-debug-apk جاهزاً للتحميل والتثبيت على هاتفك.

الطريقة 2 (Android Studio على الكمبيوتر):
1. فك ضغط الأرشيف وافتح المجلد في Android Studio.
2. اضغط Build -> Build Bundle(s) / APK(s) -> Build APK(s).

الطريقة 3 (سطر الأوامر على Linux / WSL / macOS):
  export ANDROID_NDK_HOME=/path/to/android-ndk-r27c   (مطلوب لبناء المكتبات الأصلية)
  chmod +x build-apk.sh && ./build-apk.sh

ملفات التعريف المرفقة داخل app/src/main/assets/driver/:
- meta.json
- turnip-8elite.env.sh
- kgsl-adreno830-tune.sh
- nsp-games-map.json (إن أُضيفت ألعاب NSP)
`}(e)}];t.length>0&&r.push({filename:`app/src/main/assets/driver/nsp-games-map.json`,language:`json`,label:`assets/nsp-games-map.json`,description:`خريطة ألعاب NSP المكتشفة المضمّنة داخل مشروع APK.`,content:tt(t)});let i=new Set(r.map(e=>e.filename));for(let[e,t]of Object.entries(n))i.has(e)||r.push({filename:e,language:`text`,label:e,description:``,content:t});return r}var gt=Object.assign({"../../android/README-APK-AR.txt":`مشروع تطبيق Android (APK) — AdrenoForge 8E
================================================
الحزمة: com.adrenoforge.elite
المعالج المستهدف: Snapdragon 8 Elite (ARM64 / API 31-35)
توزيع الأنوية النشط: قناع 0xFF (8 خيوط — جميع الأنوية الثمانية عند 0xFF)

ملاحظة هامة وصادقة:
هذه المنصة (بيئة ويب) لا تستطيع إنتاج ملف .apk ثنائي موقّع مباشرةً داخل المتصفح.
بدلاً من ذلك، يضم هذا الأرشيف مشروع Android Kotlin / Gradle كامل وجاهز لإنتاج ملف APK حقيقي بـ 3 طرق سهلة:

الطريقة 1 (الأسهل — بدون تثبيت Android Studio):
1. أنشئ مستودعاً جديداً على GitHub وارفع محتويات هذا الأرشيف إليه.
2. افتح تبويب Actions في المستودع وشغّل "Build AdrenoForge 8E APK".
3. خلال دقيقتين تقريباً سيظهر لك ملف AdrenoForge8E-arm64-debug-apk جاهزاً للتحميل والتثبيت على هاتفك.

الطريقة 2 (Android Studio على الكمبيوتر):
1. فك ضغط الأرشيف وافتح المجلد في Android Studio.
2. اضغط Build -> Build Bundle(s) / APK(s) -> Build APK(s).

الطريقة 3 (سطر الأوامر على Linux / WSL / macOS):
  export ANDROID_NDK_HOME=/path/to/android-ndk-r27c   (مطلوب لبناء المكتبات الأصلية)
  chmod +x build-apk.sh && ./build-apk.sh

ملفات التعريف المرفقة داخل app/src/main/assets/driver/:
- meta.json
- turnip-8elite.env.sh
- kgsl-adreno830-tune.sh
- nsp-games-map.json (إن أُضيفت ألعاب NSP)
`,"../../android/app/build.gradle.kts":`plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.adrenoforge.elite"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.adrenoforge.elite"
        minSdk = 31
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        ndk {
            abiFilters += listOf("arm64-v8a")
        }
    }

    packaging {
        jniLibs {
            // The CLI ships as libadrenoforge_cli.so and must be extracted to be executed.
            useLegacyPackaging = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
        debug {
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
`,"../../android/app/src/main/AndroidManifest.xml":`<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />

    <uses-feature android:name="android.hardware.vulkan.version" android:version="0x403000" android:required="false" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:largeHeap="true"
        android:supportsRtl="true"
        android:icon="@drawable/ic_launcher_foreground"
        android:label="@string/app_name"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden|uiMode"
            android:windowSoftInputMode="adjustResize"
            android:launchMode="singleTask">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- Register handler for .nsp files -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <!-- File managers report .nsp as octet-stream; the name is checked in code. -->
                <data android:scheme="content" android:mimeType="application/octet-stream" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,"../../android/app/src/main/java/com/adrenoforge/elite/MainActivity.kt":`package com.adrenoforge.elite

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.webkit.WebViewAssetLoader
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.concurrent.ConcurrentLinkedQueue
import java.util.concurrent.TimeUnit

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private val pendingNsp = ConcurrentLinkedQueue<String>()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        // The web bundle is served from a virtual https origin: module scripts
        // and stylesheets are blocked by CORS when loaded from file://.
        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

            // Only bundled pages may run inside the WebView (they can reach the native bridge).
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == WebViewAssetLoader.DEFAULT_DOMAIN) return false
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, request.url))
                } catch (_: Exception) {}
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                params: FileChooserParams?
            ): Boolean {
                fileChooserCallback?.onReceiveValue(null)
                fileChooserCallback = callback
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                }
                startActivityForResult(intent, FILE_CHOOSER_REQUEST)
                return true
            }
        }

        webView.addJavascriptInterface(AdrenoNativeBridge(), "AdrenoNative")
        webView.loadUrl("https://\${WebViewAssetLoader.DEFAULT_DOMAIN}/assets/www/index.html")

        val fromHistory = intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0
        if (savedInstanceState == null && !fromHistory) handleViewIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleViewIntent(intent)
    }

    /** Reads the leading 64 KB of an opened .nsp file and hands it to the web UI. */
    private fun handleViewIntent(intent: Intent?) {
        if (intent?.action != Intent.ACTION_VIEW) return
        val uri = intent.data ?: return
        Thread {
            try {
                var name = uri.lastPathSegment ?: "file"
                var size = 0L
                contentResolver.query(
                    uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null
                )?.use { c ->
                    if (c.moveToFirst()) {
                        if (!c.isNull(0)) name = c.getString(0)
                        if (!c.isNull(1)) size = c.getLong(1)
                    }
                }
                val lower = name.lowercase()
                if (!lower.endsWith(".nsp") && !lower.endsWith(".nsz")) {
                    toast("هذا ليس ملف NSP: $name")
                    return@Thread
                }
                val header = ByteArray(65536)
                var read = 0
                contentResolver.openInputStream(uri)!!.use { input ->
                    while (read < header.size) {
                        val n = input.read(header, read, header.size - read)
                        if (n < 0) break
                        read += n
                    }
                }
                pendingNsp.add(
                    JSONObject()
                        .put("name", name)
                        .put("size", size)
                        .put("headerBase64", Base64.encodeToString(header, 0, read, Base64.NO_WRAP))
                        .toString()
                )
                runOnUiThread {
                    webView.evaluateJavascript("window.dispatchEvent(new Event('adreno-nsp'))", null)
                }
            } catch (_: Exception) {
                toast("تعذرت قراءة ملف NSP")
            }
        }.start()
    }

    private fun toast(message: String) = runOnUiThread {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == FILE_CHOOSER_REQUEST) {
            val uris = mutableListOf<Uri>()
            if (resultCode == RESULT_OK && data != null) {
                data.clipData?.let { clip ->
                    for (i in 0 until clip.itemCount) {
                        uris.add(clip.getItemAt(i).uri)
                    }
                } ?: data.data?.let { uris.add(it) }
            }
            fileChooserCallback?.onReceiveValue(if (uris.isEmpty()) null else uris.toTypedArray())
            fileChooserCallback = null
        }
    }

    /**
     * Runs the bundled C11 CLI (shipped as libadrenoforge_cli.so so Android
     * extracts it into nativeLibraryDir, where it is allowed to execute).
     */
    private fun runNativeCli(mode: String, confText: String, appName: String): String {
        val libDir = applicationInfo.nativeLibraryDir
        val out = File.createTempFile("cli", ".out", cacheDir)
        val conf = File.createTempFile("cli", ".conf", cacheDir)
        try {
            conf.writeText(confText)
            val safeApp = appName.takeIf { it.matches(Regex("[a-zA-Z0-9._-]{1,64}")) }
            val args: List<String> = when (mode) {
                "device" -> listOf("--device")
                "probe" -> listOf("--probe")
                "plan" -> listOf("--config", conf.path, "--plan", "--env", "--device") +
                    (safeApp?.let { listOf("--app", it) } ?: emptyList())
                "app" -> listOf("--app", safeApp ?: "generic", "--plan", "--env")
                "tune" -> listOf("--config", conf.path, "--tune-script")
                else -> return result(false, "", "Unknown mode")
            }
            val builder = ProcessBuilder(listOf("$libDir/libadrenoforge_cli.so") + args)
                .redirectErrorStream(true)
                .redirectOutput(out)
            builder.environment()["LD_LIBRARY_PATH"] = libDir
            val process = builder.start()
            if (!process.waitFor(5, TimeUnit.SECONDS)) {
                process.destroyForcibly()
                return result(false, "", "انتهت مهلة أداة adrenoforge_cli")
            }
            val text = out.readText()
            return if (process.exitValue() == 0) result(true, text, "") else result(false, "", text)
        } catch (e: Exception) {
            return result(false, "", e.message ?: "تعذر تشغيل أداة adrenoforge_cli")
        } finally {
            out.delete()
            conf.delete()
        }
    }

    private fun result(ok: Boolean, out: String, error: String): String =
        JSONObject().put("ok", ok).put("out", out).put("error", error).toString()

    inner class AdrenoNativeBridge {
        @JavascriptInterface
        fun runCli(mode: String, confText: String, appName: String): String =
            runNativeCli(mode, confText, appName)

        @JavascriptInterface
        fun listNativeLibs(): String {
            val items = JSONArray()
            File(applicationInfo.nativeLibraryDir).listFiles()?.sortedBy { it.name }?.forEach {
                items.put(JSONObject().put("name", it.name).put("sizeBytes", it.length()))
            }
            return items.toString()
        }

        @JavascriptInterface
        fun takePendingNsp(): String = pendingNsp.poll() ?: ""

        /** Saves a generated file into the public Downloads folder. */
        @JavascriptInterface
        fun saveFile(name: String, base64: String, mime: String): Boolean {
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, name)
                put(MediaStore.Downloads.MIME_TYPE, mime)
                put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                put(MediaStore.Downloads.IS_PENDING, 1)
            }
            var uri: Uri? = null
            return try {
                uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)!!
                contentResolver.openOutputStream(uri!!)!!.use {
                    it.write(Base64.decode(base64, Base64.DEFAULT))
                }
                values.clear()
                values.put(MediaStore.Downloads.IS_PENDING, 0)
                contentResolver.update(uri!!, values, null, null)
                true
            } catch (_: Exception) {
                uri?.let { contentResolver.delete(it, null, null) }
                false
            }
        }

        @JavascriptInterface
        fun getDeviceSpecsJson(): String {
            val am = getSystemService(ACTIVITY_SERVICE) as android.app.ActivityManager
            val mi = android.app.ActivityManager.MemoryInfo()
            am.getMemoryInfo(mi)
            val totalMb = mi.totalMem / (1024 * 1024)
            val availMb = mi.availMem / (1024 * 1024)
            val hasSve = try {
                File("/proc/cpuinfo").readText().contains(Regex("\\\\bsve2?\\\\b"))
            } catch (_: Exception) {
                false
            }
            val specs = JSONObject()
                .put("soc", android.os.Build.SOC_MODEL)
                .put("abis", android.os.Build.SUPPORTED_ABIS.joinToString(","))
                .put("cores", Runtime.getRuntime().availableProcessors())
                .put("totalRamMb", totalMb)
                .put("availRamMb", availMb)
                .put("hasSve", hasSve)
            try {
                specs.put(
                    "governor",
                    File("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor").readText().trim()
                )
            } catch (_: Exception) {}
            return specs.toString()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    private companion object {
        const val FILE_CHOOSER_REQUEST = 1001
    }
}
`,"../../android/app/src/main/res/drawable/ic_launcher_foreground.xml":`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#0B1018" android:pathData="M0,0h108v108h-108z"/>
    <path android:fillColor="#2563EB" android:pathData="M28,28h52v52h-52z"/>
    <path android:fillColor="#0B1018" android:pathData="M36,36h36v36h-36z"/>
    <path android:fillColor="#38BDF8" android:pathData="M45,45h18v18h-18z"/>
</vector>
`,"../../android/app/src/main/res/values/colors.xml":`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="af_bg">#0B1018</color>
    <color name="af_primary">#2563EB</color>
    <color name="af_accent">#38BDF8</color>
</resources>
`,"../../android/app/src/main/res/values/strings.xml":`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">AdrenoForge 8E</string>
</resources>
`,"../../android/build-apk.sh":`#!/usr/bin/env bash
set -euo pipefail
# ===================================================================
# AdrenoForge 8E — Local Android APK Builder (ARM64 / API 31-35)
# Requirements: JDK 17, Android SDK, Gradle (or open in Android Studio)
# ===================================================================

echo "[1/3] Checking Gradle / JDK..."
java -version
if [ ! -f "./gradlew" ]; then
  if command -v gradle >/dev/null 2>&1; then
    gradle wrapper --gradle-version 8.10.2
  else
    echo "NOTE: Open this folder directly in Android Studio and press Build > Build APK(s)."
    exit 1
  fi
fi

# The app runs the C11 CLI and libraries; build them first (needs the Android NDK).
NATIVE=""
for d in ./native ../native; do [ -f "$d/build-so-android.sh" ] && NATIVE="$d" && break; done
if [ -z "\${ANDROID_NDK_HOME:-}" ] || [ -z "$NATIVE" ]; then
  echo "ERROR: set ANDROID_NDK_HOME (NDK r27c) so the native libraries can be built."
  exit 1
fi
bash "$NATIVE/build-so-android.sh"
mkdir -p app/src/main/jniLibs/arm64-v8a
cp "$NATIVE"/build/android-arm64/*.so app/src/main/jniLibs/arm64-v8a/
cp "$NATIVE"/build/android-arm64/adrenoforge_cli app/src/main/jniLibs/arm64-v8a/libadrenoforge_cli.so

echo "[2/3] Building ARM64 Debug APK..."
chmod +x ./gradlew
./gradlew assembleDebug --no-daemon

echo "[3/3] Done! APK generated at:"
ls -lh app/build/outputs/apk/debug/*.apk
`,"../../android/build.gradle.kts":`plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`,"../../android/capacitor.config.json":`{
  "appId": "com.adrenoforge.elite",
  "appName": "AdrenoForge 8E",
  "webDir": "dist",
  "server": {
    "androidScheme": "https"
  },
  "android": {
    "allowMixedContent": false,
    "captureInput": true,
    "backgroundColor": "#0B1018"
  }
}`,"../../android/gradle.properties":`org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,"../../android/settings.gradle.kts":`pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "AdrenoForge8E"
include(":app")
`}),_t=Object.assign({"../../native/CMakeLists.txt":`cmake_minimum_required(VERSION 3.22)
project(adrenoforge8e_native LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
set(CMAKE_C_VISIBILITY_PRESET hidden)

if(ANDROID)
  add_compile_options(-O3 -march=armv8.7-a+fp16+bf16+i8mm+dotprod+crypto -Wall -Wextra -Werror=implicit-function-declaration)
  add_link_options(-Wl,-z,max-page-size=16384 -Wl,--gc-sections)
else()
  add_compile_options(-O2 -Wall -Wextra -Werror=implicit-function-declaration)
endif()

include_directories(\${CMAKE_CURRENT_SOURCE_DIR}/include)

# 1. Core Snapdragon 8 Elite scheduler & conflict sanitizer (.so)
add_library(adreno830_sched SHARED src/adreno830_sched.c)

# 2. Binary PFS0 (.nsp) header parser & unified Turnip profile builder (.so)
add_library(adreno830_nsp SHARED src/adreno830_nsp.c)
target_link_libraries(adreno830_nsp PRIVATE adreno830_sched)

# 3. Vulkan ICD wrapper library chaining to libvulkan_freedreno.so (.so)
add_library(adrenoforge_icd SHARED src/vulkan_icd_shim.c)
target_link_libraries(adrenoforge_icd PRIVATE adreno830_nsp adreno830_sched dl)

# 4. Native CLI diagnostic & NSP scanner binary
add_executable(adrenoforge_cli src/adrenoforge_cli.c)
target_link_libraries(adrenoforge_cli PRIVATE adrenoforge_icd adreno830_nsp adreno830_sched dl)

# 5. Native C verification test runner (host build only)
if(NOT ANDROID)
  enable_testing()
  add_executable(test_native tests/test_native.c)
  target_link_libraries(test_native PRIVATE adreno830_sched adreno830_nsp adrenoforge_icd dl)
  add_test(NAME adrenoforge_native_suite COMMAND test_native)
endif()
`,"../../native/README.md":"# AdrenoForge 8E — Native C11 / `.so` Infrastructure (Verified SM8750 / Adreno 830)\n\nThis directory contains the native C11 shared-library infrastructure tuned for the verified **Snapdragon 8 Elite (SM8750)** hardware profile:\n- **ABI / Safe ISA**: `arm64-v8a` only · **`ARMv8.7-A`** (`-march=armv8.7-a+fp16+bf16+i8mm+dotprod+crypto`) — **NO `SVE`/`SVE2`** (prevents `SIGILL` crashes on this device)\n- **CPU (`walt` governor)**: `2× Oryon Phoenix L` (`1017–4473 MHz`, bits `6..7`) + `6× Oryon Phoenix M` (`384–3532 MHz`, bits `0..5`), default mask `0xFF`, 8 threads\n- **GPU**: `Adreno (TM) 830` Gen 8 Sliced (`3 slices`, `12 MB GMEM` / `4 MB per slice`, `UBWC v5`, `LRZ`), stock reference `OpenGL ES 3.2 V@0800.64.8` / `EGL 1.5` (`16384` max texture, `125` extensions, `78` compressed formats, ASTC/Compute/Tessellation)\n- **Memory & Storage**: `12 GB RAM` + `8.59 GB ZRAM (lzo-rle)` · `256 GB UFS` / `/data` on **`f2fs`** (`4 kB` blocks, `4 GB` ZRAM-safe shader cache default)\n- **Display**: `1440×3120` (default game render `1080×2340` preserving `19.5:9`), LTPO `10/24/30/48/60/80/120 Hz`, `HDR10 / HLG / HDR10+`\n- **Audio & Video Hints**: `48 kHz / 144 frames` low-latency audio (`unprocessed=0`) · HW decode `AV1/VP9/HEVC/AVC`, HW encode `HEVC/AVC`\n- **NPU**: Hexagon HTP (`QNN` offload flags)\n\n## Shared Libraries (`.so`)\n1. `libadreno830_sched.so` — Full 8-core Oryon Phoenix L+M scheduler, `af_device_get_caps()`, `af_config_apply_device_tuning()`, `sched_setaffinity` wrapper, and automatic conflict sanitizer.\n2. `libadreno830_nsp.so` — Binary PFS0 (`.nsp`) header parser and unified Turnip flag merger.\n3. `libadrenoforge_icd.so` — Vulkan Loader ICD wrapper exporting `vk_icdNegotiateLoaderICDInterfaceVersion`, `vk_icdGetInstanceProcAddr`, and `vk_icdGetPhysicalDeviceProcAddr`. Reads `adrenoforge.conf`, exports verified subsystem env vars, and chains via `dladdr()`/`dlopen()` to `libvulkan_freedreno.so` or `vulkan.ad0830.so`.\n4. `adrenoforge_cli` — Supports `--device`, `--plan`, `--env`, `--tune-script`, `--scan <nsp_dir>`, and `--config <file.conf>`.\n\n> **Note:** `AF_VIDEO_HW_DECODE` and `AAUDIO_*` env vars provide compatibility hints to emulators/wrappers rather than replacing Android's vendor MediaCodec/AudioFlinger drivers.\n\n## Local Build & Verification (Linux Host)\n```bash\nchmod +x native/build-so-linux.sh\n./native/build-so-linux.sh\n```\n\n## Android ARM64 Cross-Compile (NDK r27c)\n```bash\nexport ANDROID_NDK_HOME=/path/to/android-ndk-r27c\nchmod +x native/build-so-android.sh\n./native/build-so-android.sh\n```\n","../../native/adrenoforge.conf.example":`# AdrenoForge 8E Runtime Config (Verified SM8750 / Adreno 830 / ARMv8.7-A)
# Place at: /data/local/tmp/adrenoforge.conf (or set AF_CONFIG_PATH)

backend=turnip
cooling=passive
max_clk=960
min_clk=320
tdp=8.5

# All 8 Oryon CPU cores: 6x Phoenix M (384-3532 MHz) + 2x Phoenix L (1017-4473 MHz), governor=walt
physics_mask=0xFF
physics_threads=8

# Memory / Storage (12 GB RAM, 8.59 GB lzo-rle ZRAM, /data f2fs)
cache_gb=4
zram_safe=1

# Display (Native 1440x3120 LTPO 10/24/30/48/60/80/120 Hz, HDR10/HLG/HDR10+)
render_res=1080x2340
refresh_hz=120
hdr=1

# Audio (48 kHz / 144 frames / low-latency, unprocessed disabled)
audio_ll=1

# Hardware Video Codec Hints (HW decode: AV1,VP9,HEVC,AVC | HW encode: HEVC,AVC)
hw_video=1

# Hexagon HTP NPU offload & DXVK translation hints (1=enabled, 0=disabled)
npu=1
dxvk=1
`,"../../native/build-so-android.sh":`#!/usr/bin/env bash
set -euo pipefail

# ===================================================================
# AdrenoForge 8E — Android ARM64 (.so) Cross-Compiler (API 31+)
# Builds:
#   - libadreno830_sched.so   (All 8-core Oryon V2 scheduler + sanitizer)
#   - libadreno830_nsp.so     (Binary PFS0 / .nsp parser + dir scanner)
#   - libadrenoforge_icd.so   (Vulkan ICD wrapper chaining to Turnip)
#   - adrenoforge_cli         (Native CLI diagnostic & NSP scanner tool)
# Target: Snapdragon 8 Elite (SM8750-AB / Adreno 830 / arm64-v8a)
# ===================================================================

ROOT="$(cd "$(dirname "$0")" && pwd)"
NDK_DIR="\${ANDROID_NDK_HOME:-\${PWD}/android-ndk-r27c}"
TOOLCHAIN="\${NDK_DIR}/toolchains/llvm/prebuilt/linux-x86_64/bin"
CLANG="\${TOOLCHAIN}/aarch64-linux-android31-clang"
STRIP="\${TOOLCHAIN}/llvm-strip"
OUT="\${ROOT}/build/android-arm64"
PKG="\${ROOT}/build/AdrenoForge8E-arm64-so"

if [ ! -x "\${CLANG}" ]; then
  echo "ERROR: Android NDK clang not found at \${CLANG}"
  echo "Set ANDROID_NDK_HOME or run via GitHub Actions (.github/workflows/build-native-so.yml)."
  exit 1
fi

mkdir -p "\${OUT}" "\${PKG}"

COMMON_FLAGS="-std=c11 -O3 -march=armv8.7-a+fp16+bf16+i8mm+dotprod+crypto -fPIC -fvisibility=hidden -Wall -Wextra"
LINK_FLAGS="-Wl,-z,max-page-size=16384 -Wl,--gc-sections -Wl,-rpath,\\$ORIGIN"

echo "[1/5] Building libadreno830_sched.so (arm64-v8a)..."
"\${CLANG}" \${COMMON_FLAGS} -shared -I"\${ROOT}/include" \\
  "\${ROOT}/src/adreno830_sched.c" \\
  \${LINK_FLAGS} -Wl,-soname,libadreno830_sched.so \\
  -o "\${OUT}/libadreno830_sched.so"

echo "[2/5] Building libadreno830_nsp.so (arm64-v8a)..."
"\${CLANG}" \${COMMON_FLAGS} -shared -I"\${ROOT}/include" \\
  "\${ROOT}/src/adreno830_nsp.c" \\
  -L"\${OUT}" -ladreno830_sched \${LINK_FLAGS} -Wl,-soname,libadreno830_nsp.so \\
  -o "\${OUT}/libadreno830_nsp.so"

echo "[3/5] Building libadrenoforge_icd.so (arm64-v8a)..."
"\${CLANG}" \${COMMON_FLAGS} -shared -I"\${ROOT}/include" \\
  "\${ROOT}/src/vulkan_icd_shim.c" \\
  -L"\${OUT}" -ladreno830_nsp -ladreno830_sched -ldl \${LINK_FLAGS} -Wl,-soname,libadrenoforge_icd.so \\
  -o "\${OUT}/libadrenoforge_icd.so"

echo "[4/5] Building adrenoforge_cli (arm64-v8a)..."
"\${CLANG}" \${COMMON_FLAGS} -pie -I"\${ROOT}/include" \\
  "\${ROOT}/src/adrenoforge_cli.c" \\
  -L"\${OUT}" -ladrenoforge_icd -ladreno830_nsp -ladreno830_sched -ldl \${LINK_FLAGS} \\
  -o "\${OUT}/adrenoforge_cli"

echo "[5/5] Stripping & packaging AdrenoTools ZIP..."
"\${STRIP}" --strip-unneeded "\${OUT}"/*.so "\${OUT}/adrenoforge_cli"
cp "\${OUT}"/*.so "\${OUT}/adrenoforge_cli" "\${ROOT}/adrenoforge.conf.example" "\${PKG}/"

cat > "\${PKG}/meta.json" <<'EOF'
{
  "schemaVersion": 1,
  "name": "AdrenoForge 8E Native ICD (SM8750 / Adreno 830)",
  "description": "Native ARM64 .so wrapper (ARMv8.7-A, NO SVE): live /proc+/sys RAM & thermal probing, automatic Eden/Winlator/Retro app detection, active vkCreateDevice & extension wrapping, 8-core Oryon Phoenix L 4473MHz + M 3532MHz (walt), Adreno 830 V@0800.64.8, ZRAM/f2fs safe cache, LTPO 120Hz HDR10+, 48kHz/144f audio, HW AV1/VP9/HEVC/AVC hints & PFS0 NSP scanner. Chains to adjacent libvulkan_freedreno.so via dladdr.",
  "author": "AdrenoForge Lab",
  "packageVersion": "5",
  "vendor": "Mesa / AdrenoForge",
  "driverVersion": "25.3.0-8elite-v87",
  "minApi": 31,
  "libraryName": "libadrenoforge_icd.so",
  "targetChipset": "SM8750 (ARMv8.7-A) / Adreno 830"
}
EOF

(cd "\${PKG}" && zip -9 -r "\${ROOT}/build/AdrenoForge8E-SM8750-ICD-Wrapper.zip" .)
echo "DONE: \${ROOT}/build/AdrenoForge8E-SM8750-ICD-Wrapper.zip"
ls -lh "\${OUT}"
`,"../../native/build-so-linux.sh":`#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
OUT="\${ROOT}/build/linux"
mkdir -p "\${OUT}"

echo "[1/5] Compiling libadreno830_sched.so..."
gcc -std=c11 -O2 -fPIC -fvisibility=hidden -shared -Wall -Wextra \\
  -I"\${ROOT}/include" \\
  "\${ROOT}/src/adreno830_sched.c" \\
  -Wl,-soname,libadreno830_sched.so \\
  -o "\${OUT}/libadreno830_sched.so"

echo "[2/5] Compiling libadreno830_nsp.so..."
gcc -std=c11 -O2 -fPIC -fvisibility=hidden -shared -Wall -Wextra \\
  -I"\${ROOT}/include" \\
  "\${ROOT}/src/adreno830_nsp.c" \\
  -L"\${OUT}" -ladreno830_sched -Wl,-rpath,'$ORIGIN' \\
  -Wl,-soname,libadreno830_nsp.so \\
  -o "\${OUT}/libadreno830_nsp.so"

echo "[3/5] Compiling libadrenoforge_icd.so..."
gcc -std=c11 -O2 -fPIC -fvisibility=hidden -shared -Wall -Wextra \\
  -I"\${ROOT}/include" \\
  "\${ROOT}/src/vulkan_icd_shim.c" \\
  -L"\${OUT}" -ladreno830_nsp -ladreno830_sched -ldl -Wl,-rpath,'$ORIGIN' \\
  -Wl,-soname,libadrenoforge_icd.so \\
  -o "\${OUT}/libadrenoforge_icd.so"

echo "[4/5] Compiling adrenoforge_cli & test_native..."
gcc -std=c11 -O2 -Wall -Wextra \\
  -I"\${ROOT}/include" \\
  "\${ROOT}/src/adrenoforge_cli.c" \\
  -L"\${OUT}" -ladrenoforge_icd -ladreno830_nsp -ladreno830_sched -ldl \\
  -Wl,-rpath,"\${OUT}" \\
  -o "\${OUT}/adrenoforge_cli"

gcc -std=c11 -O2 -Wall -Wextra \\
  -I"\${ROOT}/include" \\
  "\${ROOT}/tests/test_native.c" \\
  -L"\${OUT}" -ladreno830_sched -ladreno830_nsp -ladrenoforge_icd -ldl \\
  -Wl,-rpath,"\${OUT}" \\
  -o "\${OUT}/test_native"

echo "[5/5] Running native tests & CLI verification..."
"\${OUT}/test_native"
"\${OUT}/adrenoforge_cli" --plan --env
echo ""
echo "Exported Vulkan ICD symbols in libadrenoforge_icd.so:"
nm -D --defined-only "\${OUT}/libadrenoforge_icd.so" | grep -E 'vk_icd|af_' || true
ls -lh "\${OUT}"/*.so "\${OUT}/adrenoforge_cli"
`,"../../native/include/adreno830_driver.h":`#ifndef ADRENO830_DRIVER_H
#define ADRENO830_DRIVER_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* =========================================================================
 * Target SoC: Qualcomm Snapdragon 8 Elite (SM8750 — Verified DevCheck Pro Bin)
 *   ABI : arm64-v8a ONLY | ISA: ARMv8.7-A (NO SVE/SVE2!)
 *   CPU : 2x Oryon Phoenix L @ 1017-4473 MHz (bits 6..7, governor: walt)
 *         6x Oryon Phoenix M @  384-3532 MHz (bits 0..5, governor: walt)
 *   GPU : Adreno (TM) 830 (Gen 8 Sliced) — 3 slices, 12 MB GMEM (4 MB/slice)
 *         Stock Ref: OpenGL ES 3.2 V@0800.64.8 | EGL 1.5 | 125 GL ext | 78 fmt
 *   MEM : 12 GB RAM (11.65 GB usable) + 8.59 GB ZRAM (lzo-rle, 3.3x)
 *   FS  : 256 GB UFS / /data on f2fs (4 kB block, /dev/block/dm-81)
 *   DSP : 1440x3120 (19.5:9) LTPO 10/24/30/48/60/80/120 Hz | HDR10/HLG/HDR10+
 *   AUD : 48 kHz / 144 frames / 16-bit Low-Latency & Pro Audio (no unprocessed)
 *   VID : HW Decode AV1/VP9/HEVC/AVC | HW Encode HEVC/AVC
 *   NPU : Hexagon HTP — 45+ TOPS (INT8 / FP16 / Mixed)
 * ========================================================================= */

#define AF_SOC_NAME               "SM8750"
#define AF_SOC_ABI                "arm64-v8a"
#define AF_CPU_ISA_SAFE           "armv8.7-a+fp16+bf16+i8mm+dotprod+crypto"
#define AF_CPU_HAS_SVE            0
#define AF_CPU_GOVERNOR           "walt"
#define AF_CPU_CORE_COUNT         8
#define AF_CPU_PRIME_COUNT        2
#define AF_CPU_PERF_COUNT         6
#define AF_CPU_PRIME_MIN_MHZ      1017
#define AF_CPU_PRIME_MAX_MHZ      4473
#define AF_CPU_PERF_MIN_MHZ       384
#define AF_CPU_PERF_MAX_MHZ       3532
#define AF_CPU_MASK_ALL           0xFFu   /* Bits 0..7: 2 Phoenix L + 6 Phoenix M */
#define AF_CPU_MASK_PRIME         0xC0u   /* Bits 6..7: 2 Phoenix L only          */
#define AF_CPU_MASK_PERF          0x3Fu   /* Bits 0..5: 6 Phoenix M only          */

#define AF_GPU_NAME               "Adreno (TM) 830"
#define AF_GL_VERSION_REF         "OpenGL ES 3.2 V@0800.64.8"
#define AF_EGL_VERSION_REF        "1.5 Android META-EGL"
#define AF_GPU_SLICE_COUNT        3
#define AF_GPU_GMEM_TOTAL_MB      12
#define AF_GPU_MIN_CLK_MHZ        220
#define AF_GPU_MAX_CLK_MHZ        1100
#define AF_GL_MAX_TEXTURE_SIZE    16384
#define AF_GL_MAX_3D_TEXTURE      2048
#define AF_GL_MAX_VIEWPORT        16384
#define AF_GL_MAX_MSAA            4
#define AF_GL_MAX_VERTEX_ATTRIBS  32
#define AF_GL_MAX_VARYING_VECS    124
#define AF_GL_MAX_TEX_UNITS_COMB  96
#define AF_GL_MAX_COLOR_ATTACH    8
#define AF_GL_COMPRESSED_FMTS     78
#define AF_GL_EXTENSION_COUNT     125

#define AF_RAM_TOTAL_GB           12
#define AF_RAM_USABLE_MB          11930   /* 11.65 GB */
#define AF_RAM_TYPICAL_FREE_MB    2437    /* ~2.38 GB observed free */
#define AF_ZRAM_TOTAL_MB          8796    /* 8.59 GB */
#define AF_ZRAM_ALGO              "lzo-rle"
#define AF_STORAGE_TOTAL_GB       256
#define AF_STORAGE_FS             "f2fs"
#define AF_STORAGE_BLOCK_KB       4
#define AF_STORAGE_DATA_FREE_GB   46

#define AF_DISPLAY_NATIVE_W       1440
#define AF_DISPLAY_NATIVE_H       3120
#define AF_DISPLAY_GAME_W         1080
#define AF_DISPLAY_GAME_H         2340
#define AF_DISPLAY_FALLBACK_W     720
#define AF_DISPLAY_FALLBACK_H     1560
#define AF_DISPLAY_MAX_HZ         120
#define AF_DISPLAY_LTPO_RATES     "10,24,30,48,60,80,120"
#define AF_DISPLAY_HDR_MODES      "HDR10,HLG,HDR10+"
#define AF_DISPLAY_PPI            502
#define AF_DISPLAY_DPI            560

#define AF_AUDIO_RATE_HZ          48000
#define AF_AUDIO_BUFFER_FRAMES    144
#define AF_AUDIO_BIT_DEPTH        16
#define AF_AUDIO_LOW_LATENCY      1
#define AF_AUDIO_PRO_SUPPORT      1
#define AF_AUDIO_UNPROCESSED      0

#define AF_VIDEO_HW_DECODE        "AV1,VP9,HEVC,AVC"
#define AF_VIDEO_HW_ENCODE        "HEVC,AVC"

/* Export visibility macro for shared objects (.so) */
#if defined(__GNUC__) || defined(__clang__)
#define AF_API __attribute__((visibility("default")))
#else
#define AF_API
#endif

/* ---- Driver / Turnip configuration bitflags ---- */
typedef enum {
    AF_BACKEND_TURNIP_A8XX   = 0,
    AF_BACKEND_QUALCOMM_V800 = 1,
    AF_BACKEND_HYBRID_ZINK   = 2
} af_backend_t;

typedef enum {
    AF_RENDER_GMEM_AUTO   = 0,
    AF_RENDER_GMEM_FORCED = 1,
    AF_RENDER_SYSMEM      = 2
} af_render_path_t;

typedef enum {
    AF_COOLING_PASSIVE    = 0,
    AF_COOLING_AIR_FAN    = 1,
    AF_COOLING_TEC        = 2
} af_cooling_t;

typedef enum {
    AF_PHYSICS_CPU_ALL_CORES  = 0, /* 2 Phoenix L + 6 Phoenix M (0xFF, 8 threads) */
    AF_PHYSICS_CPU_PERF_ONLY  = 1, /* 6 Phoenix M (0x3F, 6 threads)               */
    AF_PHYSICS_GPU_LEGACY     = 2  /* Legacy GPU compute (discouraged)            */
} af_physics_target_t;

typedef enum {
    AF_NPU_INT8       = 0,
    AF_NPU_FP16       = 1,
    AF_NPU_MIXED      = 2
} af_npu_precision_t;

typedef enum {
    AF_TU_GMEM            = 1u << 0,
    AF_TU_SYSMEM          = 1u << 1,
    AF_TU_NOCONFORM       = 1u << 2,
    AF_TU_NOBIN           = 1u << 3,
    AF_TU_FLUSHALL        = 1u << 4,
    AF_TU_NOUBWC          = 1u << 5,
    AF_TU_NOLRZ           = 1u << 6,
    AF_TU_NOLRZFC         = 1u << 7,
    AF_TU_FORCECBUF       = 1u << 8,
    AF_TU_UNALIGNED_STORE = 1u << 9,
    AF_TU_DYNAMIC         = 1u << 10,
    AF_TU_HIPRIO          = 1u << 11
} af_tu_flags_t;

typedef enum {
    AF_IR3_SPILLALL       = 1u << 0,
    AF_IR3_NOPREAMBLE     = 1u << 1,
    AF_IR3_NOUBOOPT       = 1u << 2,
    AF_IR3_NOFP16         = 1u << 3
} af_ir3_debug_t;

typedef enum {
    AF_EXT_DESCRIPTOR_BUFFER = 1u << 0,
    AF_EXT_GPL               = 1u << 1,
    AF_EXT_ROBUSTNESS2       = 1u << 2,
    AF_EXT_FLOAT16_INT8      = 1u << 3,
    AF_EXT_RAY_QUERY         = 1u << 4,
    AF_EXT_FSR               = 1u << 5,
    AF_EXT_DYNAMIC_RENDERING = 1u << 6
} af_vk_ext_t;

typedef enum {
    AF_FD_UBWC_FLAG_HINT  = 1u << 0,
    AF_FD_HW_MULTIVIEW    = 1u << 1,
    AF_FD_FS_TEX_PREFETCH = 1u << 2,
    AF_FD_ASTC_DECODE     = 1u << 3,
    AF_FD_LRZ_DIR_TRACK   = 1u << 4,
    AF_FD_Z24UINT_S8UINT  = 1u << 5,
    AF_FD_8BIT_UBO        = 1u << 6,
    AF_FD_RAY_TRACING     = 1u << 7
} af_fd_features_t;

typedef struct {
    char     soc_name[32];
    char     abi[16];
    char     safe_isa[64];
    uint8_t  has_sve;
    char     governor[16];
    uint32_t prime_min_mhz;
    uint32_t prime_max_mhz;
    uint32_t perf_min_mhz;
    uint32_t perf_max_mhz;
    char     gpu_name[32];
    char     gl_version_ref[48];
    uint32_t gl_max_texture_size;
    uint32_t gl_max_msaa;
    uint32_t gl_compressed_fmts;
    uint32_t gl_extension_count;
    uint8_t  supports_astc;
    uint8_t  supports_compute_shaders;
    uint8_t  supports_tessellation;
    uint32_t ram_total_gb;
    uint32_t zram_total_mb;
    char     zram_algo[16];
    char     storage_fs[16];
    uint32_t storage_block_kb;
    uint32_t display_w;
    uint32_t display_h;
    uint32_t display_max_hz;
    char     ltpo_rates[40];
    char     hdr_modes[32];
    uint32_t audio_rate_hz;
    uint32_t audio_buffer_frames;
    uint8_t  audio_low_latency;
    uint8_t  audio_unprocessed;
    char     video_hw_decode[32];
    char     video_hw_encode[24];
} af_device_caps_t;

typedef struct {
    af_backend_t        backend;
    af_render_path_t    render_path;
    af_cooling_t        cooling;
    uint8_t             dxvk_active;         /* 1 if DXVK/VKD3D translation active */
    uint8_t             ubwc_enabled;        /* UBWC v5 hardware compression */
    uint8_t             lrz_enabled;         /* LRZ early depth rejection */
    uint8_t             concurrent_binning;  /* 3-slice parallel binning */
    uint8_t             compiler_threads;    /* IR3 shader compiler threads (2..8) */
    uint32_t            gpu_min_clk_mhz;
    uint32_t            gpu_max_clk_mhz;
    float               tdp_limit_watts;
    float               thermal_ceiling_c;
    uint32_t            tu_flags;            /* af_tu_flags_t bitmask */
    uint32_t            ir3_debug;           /* af_ir3_debug_t bitmask */
    uint32_t            vk_extensions;       /* af_vk_ext_t bitmask */
    uint32_t            fd_features;         /* af_fd_features_t bitmask */

    /* Heterogeneous CPU / GPU / NPU allocation */
    af_physics_target_t physics_target;
    uint8_t             physics_threads;     /* Default: 8 across all cores */
    uint32_t            physics_cpu_mask;    /* Default: 0xFF (all 8 cores) */
    uint8_t             gpu_render_isolation;
    uint8_t             npu_upscaling;
    uint8_t             npu_frame_assist;
    uint8_t             npu_shader_prefetch;
    uint8_t             npu_audio_dsp;
    uint8_t             npu_thermal_ai;
    af_npu_precision_t  npu_precision;

    /* Verified SM8750 subsystem compatibility tuning */
    uint32_t            shader_cache_max_gb; /* Safe default: 4 GB (f2fs + 12GB RAM) */
    uint8_t             zram_safe_mode;      /* 1 = clamp memory churn for lzo-rle ZRAM */
    uint32_t            render_width;        /* Default: 1080 (scaled down from 1440) */
    uint32_t            render_height;       /* Default: 2340 (19.5:9 exact match) */
    uint32_t            target_refresh_hz;   /* LTPO-matched: 10/24/30/48/60/80/120 */
    uint8_t             hdr_enabled;         /* 1 = HDR10/HLG/HDR10+ hint */
    uint8_t             audio_low_latency;   /* 1 = 48 kHz / 144 frames / no unprocessed */
    uint8_t             hw_video_decode;     /* 1 = expose HW AV1/VP9/HEVC/AVC hints */
} af_driver_config_t;

typedef struct {
    int      issues_fixed;
    char     summary[640];
} af_diag_report_t;

typedef struct {
    int      cpu_id;          /* 0..7 */
    uint8_t  is_prime;        /* 1 for Oryon Phoenix L (bits 6..7), 0 for Phoenix M (0..5) */
    uint32_t min_mhz;         /* 1017 or 384 */
    uint32_t max_ghz_mhz;     /* 4473 or 3532 */
    uint8_t  active;
    uint8_t  load_pct;
    char     role[32];
} af_core_plan_t;

typedef struct {
    int      slice_id;        /* 0..2 */
    int      gmem_mb;         /* 4 MB per slice */
    uint8_t  load_pct;
} af_gpu_slice_plan_t;

typedef struct {
    int                 active_cpu_cores;
    int                 cpu_share_pct;
    int                 gpu_share_pct;
    int                 npu_share_pct;
    af_core_plan_t      cores[AF_CPU_CORE_COUNT];
    af_gpu_slice_plan_t slices[AF_GPU_SLICE_COUNT];
} af_sched_plan_t;

typedef enum {
    AF_APP_GENERIC     = 0,
    AF_APP_SWITCH_EMU  = 1, /* Eden / Yuzu / Sudachi / Citron / Skyline / Ryujinx */
    AF_APP_WINLATOR_PC = 2, /* Winlator / Box64 / Mobox / MiceWine / GameHub      */
    AF_APP_RETRO_GL_VK = 3  /* Dolphin / PPSSPP / NetherSX2 / DuckStation / Vita3K */
} af_app_profile_t;

typedef struct {
    uint8_t  probed_ok;
    uint32_t mem_total_mb;
    uint32_t mem_available_mb;
    uint32_t swap_total_mb;
    uint32_t swap_free_mb;
    uint32_t cpu_online_count;
    uint8_t  has_sve_live;
    uint32_t prime_max_mhz_live;
    uint32_t perf_max_mhz_live;
    float    thermal_c_live;
    char     governor_live[24];
} af_runtime_stats_t;

typedef struct {
    uint32_t negotiate_calls;
    uint32_t get_inst_proc_calls;
    uint32_t get_phys_proc_calls;
    uint32_t create_device_calls;
    uint32_t enum_dev_ext_calls;
    uint32_t last_dev_ext_count;
    uint8_t  backend_loaded;
    char     loaded_backend_so[64];
    char     detected_app[48];
} af_icd_counters_t;

/* ---- Scheduler, Device Caps, Runtime Probe & Sanitizer API (libadreno830_sched.so) ---- */
AF_API void             af_device_get_caps(af_device_caps_t *caps);
AF_API int              af_device_probe_runtime(af_runtime_stats_t *out);
AF_API int              af_config_adapt_runtime(af_driver_config_t *cfg,
                                                const af_runtime_stats_t *rt,
                                                af_diag_report_t *report);
AF_API af_app_profile_t af_detect_app_profile(const char *proc_name,
                                              char *matched_label,
                                              size_t label_len);
AF_API int              af_read_self_cmdline(char *out, size_t out_len);
AF_API int              af_config_apply_app_profile(af_driver_config_t *cfg,
                                                    af_app_profile_t app,
                                                    af_diag_report_t *report);
AF_API const char      *af_app_profile_name(af_app_profile_t app);
AF_API void             af_config_init_default(af_driver_config_t *cfg);
AF_API int              af_config_apply_device_tuning(af_driver_config_t *cfg, af_diag_report_t *report);
AF_API int              af_config_resolve_issues(af_driver_config_t *cfg, af_diag_report_t *report);
AF_API void             af_sched_build_plan(const af_driver_config_t *cfg, af_sched_plan_t *plan);
AF_API int              af_sched_apply_affinity_mask(uint32_t mask);
AF_API int              af_format_tu_debug(const af_driver_config_t *cfg, char *out, size_t out_len);
AF_API int              af_format_fd_features(const af_driver_config_t *cfg, char *out, size_t out_len);
AF_API int              af_format_ir3_debug(const af_driver_config_t *cfg, char *out, size_t out_len);

/* ---- Binary PFS0 (.nsp) Parser API (libadreno830_nsp.so) ---- */
#define AF_NSP_MAX_ENTRIES 64

typedef enum {
    AF_PKG_UNKNOWN = 0,
    AF_PKG_BASE    = 1,
    AF_PKG_UPDATE  = 2,
    AF_PKG_DLC     = 3
} af_pkg_kind_t;

typedef struct {
    char     name[128];
    uint64_t offset;
    uint64_t size;
} af_pfs0_entry_t;

typedef struct {
    uint8_t          valid_pfs0;
    uint32_t         entry_count;
    uint32_t         nca_count;
    uint32_t         tik_count;
    char             title_id[17];     /* Uppercase 16 hex + NUL */
    af_pkg_kind_t    kind;
    uint8_t          matched_db;
    char             game_title[96];
    uint8_t          needs_unaligned_store;
    uint8_t          needs_nolrzfc;
    uint8_t          needs_astc_decode;
    af_pfs0_entry_t  entries[AF_NSP_MAX_ENTRIES];
} af_nsp_info_t;

AF_API af_pkg_kind_t af_nsp_detect_kind(const char *title_id);
AF_API int           af_nsp_parse_pfs0(const uint8_t *buf, size_t buf_len,
                                       const char *filename, af_nsp_info_t *out);
AF_API int           af_nsp_apply_unified_profile(const af_nsp_info_t *games, size_t count,
                                                  af_driver_config_t *cfg);
AF_API int           af_nsp_scan_directory(const char *dir_path, af_driver_config_t *cfg,
                                           af_nsp_info_t *out_games, size_t max_games);
AF_API size_t        af_nsp_build_synthetic_pfs0(const char *const *names,
                                                 const uint64_t *sizes,
                                                 size_t count,
                                                 uint8_t *out,
                                                 size_t out_cap);

/* ---- Vulkan ICD Wrapper API (libadrenoforge_icd.so) ---- */
AF_API int         af_icd_load_config_file(const char *path, af_driver_config_t *cfg);
AF_API int         af_icd_apply_profile_env(const af_driver_config_t *cfg, af_diag_report_t *report);
AF_API const char *af_icd_active_backend_so(const af_driver_config_t *cfg);
AF_API void        af_icd_get_counters(af_icd_counters_t *out);
AF_API void        af_icd_reinit(void);
AF_API int         vk_icdNegotiateLoaderICDInterfaceVersion(uint32_t *pVersion);
AF_API void       *vk_icdGetInstanceProcAddr(void *instance, const char *pName);
AF_API void       *vk_icdGetPhysicalDeviceProcAddr(void *instance, const char *pName);

#ifdef __cplusplus
}
#endif

#endif /* ADRENO830_DRIVER_H */
`,"../../native/src/adreno830_nsp.c":`#include "adreno830_driver.h"

#include <ctype.h>
#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    const char *title_id;
    const char *name;
    uint8_t     unaligned_store;
    uint8_t     nolrzfc;
    uint8_t     astc_decode;
} af_db_game_t;

static const af_db_game_t SWITCH_DB[] = {
    { "0100F2C0115B6000", "The Legend of Zelda: Tears of the Kingdom", 1, 0, 1 },
    { "01007EF00011E000", "The Legend of Zelda: Breath of the Wild",   1, 0, 1 },
    { "0100A3D008C5C000", "Pokemon Scarlet",                           0, 1, 1 },
    { "01008F6008C5E000", "Pokemon Violet",                            0, 1, 1 },
    { "0100000000010000", "Super Mario Odyssey",                       0, 0, 1 },
    { "0100152000022000", "Mario Kart 8 Deluxe",                       0, 0, 1 },
    { "01006A800016E000", "Super Smash Bros. Ultimate",                1, 0, 1 },
    { "01009AA000FAA000", "Hollow Knight",                             0, 0, 0 },
    { "01006F8002326000", "Animal Crossing: New Horizons",             0, 0, 1 },
    { "010028600EBDA000", "Super Mario 3D World + Bowser's Fury",      0, 0, 1 },
    { "010015100B514000", "Super Mario Bros. Wonder",                  0, 0, 1 },
    { "010074F013262000", "Xenoblade Chronicles 3",                    1, 1, 1 },
};

static uint32_t read_u32_le(const uint8_t *p) {
    return (uint32_t)p[0] | ((uint32_t)p[1] << 8) | ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

static uint64_t read_u64_le(const uint8_t *p) {
    return (uint64_t)read_u32_le(p) | ((uint64_t)read_u32_le(p + 4) << 32);
}

static void write_u32_le(uint8_t *p, uint32_t v) {
    p[0] = (uint8_t)(v & 0xFFu);
    p[1] = (uint8_t)((v >> 8) & 0xFFu);
    p[2] = (uint8_t)((v >> 16) & 0xFFu);
    p[3] = (uint8_t)((v >> 24) & 0xFFu);
}

static void write_u64_le(uint8_t *p, uint64_t v) {
    write_u32_le(p, (uint32_t)(v & 0xFFFFFFFFu));
    write_u32_le(p + 4, (uint32_t)(v >> 32));
}

static int is_hex_str(const char *s, size_t n) {
    for (size_t i = 0; i < n; ++i) {
        if (!isxdigit((unsigned char)s[i])) return 0;
    }
    return 1;
}

static void extract_title_id_upper(const char *src, char out[17]) {
    if (!src || out[0] != '\\0') return;
    size_t len = strlen(src);
    if (len < 16) return;
    for (size_t i = 0; i + 16 <= len; ++i) {
        if (src[i] == '0' && src[i + 1] == '1' && is_hex_str(src + i, 16)) {
            for (int k = 0; k < 16; ++k) {
                out[k] = (char)toupper((unsigned char)src[i + k]);
            }
            out[16] = '\\0';
            return;
        }
    }
}

static int has_suffix_ci(const char *s, const char *suffix) {
    size_t sl = strlen(s);
    size_t xl = strlen(suffix);
    if (sl < xl) return 0;
    for (size_t i = 0; i < xl; ++i) {
        if (tolower((unsigned char)s[sl - xl + i]) != tolower((unsigned char)suffix[i])) return 0;
    }
    return 1;
}

AF_API af_pkg_kind_t af_nsp_detect_kind(const char *title_id) {
    if (!title_id || strlen(title_id) != 16) return AF_PKG_UNKNOWN;
    uint64_t val = strtoull(title_id, NULL, 16);
    uint64_t low = val & 0xFFFull;
    if (low == 0x000ull) return AF_PKG_BASE;
    if (low == 0x800ull) return AF_PKG_UPDATE;
    return AF_PKG_DLC;
}

AF_API int af_nsp_parse_pfs0(const uint8_t *buf, size_t buf_len,
                             const char *filename, af_nsp_info_t *out) {
    if (!buf || !out || buf_len < 16) return -1;
    memset(out, 0, sizeof(*out));

    if (memcmp(buf, "PFS0", 4) != 0) {
        extract_title_id_upper(filename, out->title_id);
        return -2; /* Not a valid PFS0 container header */
    }

    uint32_t file_count  = read_u32_le(buf + 4);
    uint32_t strtab_size = read_u32_le(buf + 8);
    if (file_count > 4096 || strtab_size > 1024 * 1024) return -3;

    size_t entries_off = 16;
    size_t strtab_off  = entries_off + (size_t)file_count * 24u;
    if (strtab_off + strtab_size > buf_len) return -4;

    out->valid_pfs0 = 1;
    uint32_t keep = (file_count < AF_NSP_MAX_ENTRIES) ? file_count : AF_NSP_MAX_ENTRIES;
    out->entry_count = keep;

    for (uint32_t i = 0; i < keep; ++i) {
        const uint8_t *ep = buf + entries_off + (size_t)i * 24u;
        uint64_t data_off = read_u64_le(ep);
        uint64_t data_sz  = read_u64_le(ep + 8);
        uint32_t name_off = read_u32_le(ep + 16);

        out->entries[i].offset = data_off;
        out->entries[i].size = data_sz;

        if (name_off < strtab_size) {
            size_t max_copy = strtab_size - name_off;
            if (max_copy >= sizeof(out->entries[i].name)) {
                max_copy = sizeof(out->entries[i].name) - 1;
            }
            const char *name_ptr = (const char *)(buf + strtab_off + name_off);
            strncpy(out->entries[i].name, name_ptr, max_copy);
            out->entries[i].name[max_copy] = '\\0';
        }

        if (has_suffix_ci(out->entries[i].name, ".nca")) out->nca_count++;
        if (has_suffix_ci(out->entries[i].name, ".tik")) out->tik_count++;
        if (out->title_id[0] == '\\0') {
            extract_title_id_upper(out->entries[i].name, out->title_id);
        }
    }

    if (out->title_id[0] == '\\0') {
        extract_title_id_upper(filename, out->title_id);
    }

    out->kind = af_nsp_detect_kind(out->title_id);

    /* Match base title ID (mask off update/DLC low 12 bits) */
    if (strlen(out->title_id) == 16) {
        uint64_t id_val = strtoull(out->title_id, NULL, 16);
        uint64_t base_id = id_val & ~0x1FFFull;
        char base_hex[17];
        snprintf(base_hex, sizeof(base_hex), "%016llX", (unsigned long long)base_id);

        size_t db_len = sizeof(SWITCH_DB) / sizeof(SWITCH_DB[0]);
        for (size_t i = 0; i < db_len; ++i) {
            uint64_t db_val = strtoull(SWITCH_DB[i].title_id, NULL, 16);
            if ((db_val & ~0x1FFFull) == base_id) {
                out->matched_db = 1;
                strncpy(out->game_title, SWITCH_DB[i].name, sizeof(out->game_title) - 1);
                out->needs_unaligned_store = SWITCH_DB[i].unaligned_store;
                out->needs_nolrzfc = SWITCH_DB[i].nolrzfc;
                out->needs_astc_decode = SWITCH_DB[i].astc_decode;
                break;
            }
        }
        (void)base_hex;
    }

    if (!out->matched_db) {
        strncpy(out->game_title, filename ? filename : "Unknown NSP", sizeof(out->game_title) - 1);
        out->needs_astc_decode = 1;
    }

    return 0;
}

AF_API int af_nsp_apply_unified_profile(const af_nsp_info_t *games, size_t count,
                                        af_driver_config_t *cfg) {
    if (!games || !cfg || count == 0) return -1;

    cfg->backend = AF_BACKEND_TURNIP_A8XX;
    cfg->render_path = AF_RENDER_GMEM_FORCED;
    cfg->ubwc_enabled = 1;
    cfg->lrz_enabled = 1;
    cfg->concurrent_binning = 1;
    cfg->compiler_threads = AF_CPU_CORE_COUNT;
    cfg->physics_target = AF_PHYSICS_CPU_ALL_CORES;
    cfg->physics_cpu_mask = AF_CPU_MASK_ALL;
    cfg->physics_threads = AF_CPU_CORE_COUNT;
    cfg->gpu_render_isolation = 1;

    cfg->tu_flags |= AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO;
    cfg->tu_flags &= ~(AF_TU_SYSMEM | AF_TU_NOBIN | AF_TU_FLUSHALL | AF_TU_NOUBWC | AF_TU_NOLRZ);

    for (size_t i = 0; i < count; ++i) {
        if (games[i].needs_unaligned_store) cfg->tu_flags |= AF_TU_UNALIGNED_STORE;
        if (games[i].needs_nolrzfc)         cfg->tu_flags |= AF_TU_NOLRZFC;
        if (games[i].needs_astc_decode)     cfg->fd_features |= AF_FD_ASTC_DECODE;
    }

    return 0;
}

AF_API int af_nsp_scan_directory(const char *dir_path, af_driver_config_t *cfg,
                                 af_nsp_info_t *out_games, size_t max_games) {
    if (!dir_path || !cfg) return -1;
    DIR *dir = opendir(dir_path);
    if (!dir) return -2;

    uint8_t *hdr = (uint8_t *)malloc(65536);
    if (!hdr) {
        closedir(dir);
        return -3;
    }

    af_nsp_info_t local_games[64];
    size_t cap = out_games ? max_games : 64;
    if (!out_games && cap > 64) cap = 64;
    af_nsp_info_t *target = out_games ? out_games : local_games;

    size_t found = 0;
    struct dirent *de;
    char full_path[1024];

    while ((de = readdir(dir)) != NULL && found < cap) {
        if (!has_suffix_ci(de->d_name, ".nsp")) continue;
        snprintf(full_path, sizeof(full_path), "%s/%s", dir_path, de->d_name);
        FILE *fp = fopen(full_path, "rb");
        if (!fp) continue;
        size_t nread = fread(hdr, 1, 65536, fp);
        fclose(fp);
        if (nread < 16) continue;

        af_nsp_info_t info;
        if (af_nsp_parse_pfs0(hdr, nread, de->d_name, &info) == 0) {
            target[found++] = info;
        }
    }

    free(hdr);
    closedir(dir);

    if (found > 0) {
        af_nsp_apply_unified_profile(target, found, cfg);
    }
    return (int)found;
}

AF_API size_t af_nsp_build_synthetic_pfs0(const char *const *names,
                                          const uint64_t *sizes,
                                          size_t count,
                                          uint8_t *out,
                                          size_t out_cap) {
    if (!names || !sizes || !out || count == 0) return 0;

    size_t strtab_size = 0;
    for (size_t i = 0; i < count; ++i) {
        strtab_size += strlen(names[i]) + 1;
    }
    size_t padded_strtab = (strtab_size + 7u) & ~7u;
    size_t total = 16u + count * 24u + padded_strtab;
    if (total > out_cap) return 0;

    memset(out, 0, total);
    memcpy(out, "PFS0", 4);
    write_u32_le(out + 4, (uint32_t)count);
    write_u32_le(out + 8, (uint32_t)padded_strtab);
    write_u32_le(out + 12, 0);

    size_t str_cursor = 0;
    uint64_t data_cursor = 0;
    size_t strtab_off = 16u + count * 24u;

    for (size_t i = 0; i < count; ++i) {
        uint8_t *ep = out + 16u + i * 24u;
        write_u64_le(ep, data_cursor);
        write_u64_le(ep + 8, sizes[i]);
        write_u32_le(ep + 16, (uint32_t)str_cursor);
        write_u32_le(ep + 20, 0);

        size_t nlen = strlen(names[i]) + 1;
        memcpy(out + strtab_off + str_cursor, names[i], nlen);
        str_cursor += nlen;
        data_cursor += sizes[i];
    }

    return total;
}
`,"../../native/src/adreno830_sched.c":`#define _GNU_SOURCE
#include "adreno830_driver.h"

#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if defined(__linux__) || defined(__ANDROID__)
#include <sched.h>
#include <unistd.h>
#endif

static void append_note(af_diag_report_t *report, const char *msg) {
    if (!report || !msg) return;
    size_t cur = strlen(report->summary);
    size_t rem = sizeof(report->summary) - cur - 1;
    if (rem == 0) return;
    if (cur > 0 && rem > 3) {
        strncat(report->summary, " | ", rem);
        cur = strlen(report->summary);
        rem = sizeof(report->summary) - cur - 1;
    }
    strncat(report->summary, msg, rem);
    report->issues_fixed++;
}

static void append_token(char *out, size_t out_len, const char *tok, char sep) {
    size_t cur = strlen(out);
    if (cur >= out_len - 1) return;
    if (cur > 0) {
        out[cur++] = sep;
        out[cur] = '\\0';
    }
    strncat(out, tok, out_len - cur - 1);
}

static int read_text_file_line(const char *path, char *out, size_t out_len) {
    if (!path || !out || out_len < 2) return -1;
    FILE *fp = fopen(path, "r");
    if (!fp) return -1;
    if (!fgets(out, (int)out_len, fp)) {
        fclose(fp);
        return -1;
    }
    fclose(fp);
    size_t len = strlen(out);
    while (len > 0 && (out[len - 1] == '\\n' || out[len - 1] == '\\r' || out[len - 1] == ' ' || out[len - 1] == '\\t')) {
        out[--len] = '\\0';
    }
    return 0;
}

static int str_contains_ci(const char *haystack, const char *needle) {
    if (!haystack || !needle || !needle[0]) return 0;
    size_t nlen = strlen(needle);
    for (const char *p = haystack; *p; ++p) {
        size_t i = 0;
        while (i < nlen && p[i] && tolower((unsigned char)p[i]) == tolower((unsigned char)needle[i])) {
            i++;
        }
        if (i == nlen) return 1;
    }
    return 0;
}

AF_API const char *af_app_profile_name(af_app_profile_t app) {
    switch (app) {
        case AF_APP_SWITCH_EMU:  return "switch_emulator";
        case AF_APP_WINLATOR_PC: return "winlator_pc";
        case AF_APP_RETRO_GL_VK: return "retro_gl_vk";
        case AF_APP_GENERIC:
        default:                 return "generic";
    }
}

AF_API int af_read_self_cmdline(char *out, size_t out_len) {
    if (!out || out_len < 2) return -1;
    out[0] = '\\0';
#if defined(__linux__) || defined(__ANDROID__)
    FILE *fp = fopen("/proc/self/cmdline", "r");
    if (!fp) return -1;
    size_t n = fread(out, 1, out_len - 1, fp);
    fclose(fp);
    if (n == 0) return -1;
    out[n] = '\\0';
    /* Replace NUL separators in cmdline with spaces so full argv[0] + pkg match works */
    for (size_t i = 0; i < n; ++i) {
        if (out[i] == '\\0') {
            if (i + 1 < n && out[i + 1] != '\\0') out[i] = ' ';
            else break;
        }
    }
    return 0;
#else
    return -1;
#endif
}

AF_API af_app_profile_t af_detect_app_profile(const char *proc_name,
                                              char *matched_label,
                                              size_t label_len) {
    if (matched_label && label_len > 0) matched_label[0] = '\\0';
    if (!proc_name || !proc_name[0]) {
        if (matched_label && label_len > 0) snprintf(matched_label, label_len, "generic");
        return AF_APP_GENERIC;
    }

    static const char *const k_switch[] = {
        "eden", "yuzu", "sudachi", "citron", "skyline", "strato", "ryujinx", "kenji", "uzuy"
    };
    for (size_t i = 0; i < sizeof(k_switch) / sizeof(k_switch[0]); ++i) {
        if (str_contains_ci(proc_name, k_switch[i])) {
            if (matched_label && label_len > 0) snprintf(matched_label, label_len, "%s", k_switch[i]);
            return AF_APP_SWITCH_EMU;
        }
    }

    static const char *const k_winlator[] = {
        "winlator", "box64", "mobox", "micewine", "gamehub", "horizon", "exagear"
    };
    for (size_t i = 0; i < sizeof(k_winlator) / sizeof(k_winlator[0]); ++i) {
        if (str_contains_ci(proc_name, k_winlator[i])) {
            if (matched_label && label_len > 0) snprintf(matched_label, label_len, "%s", k_winlator[i]);
            return AF_APP_WINLATOR_PC;
        }
    }

    static const char *const k_retro[] = {
        "dolphin", "ppsspp", "nethersx2", "aethersx2", "duckstation", "vita3k", "retroarch", "azahar", "lime3ds"
    };
    for (size_t i = 0; i < sizeof(k_retro) / sizeof(k_retro[0]); ++i) {
        if (str_contains_ci(proc_name, k_retro[i])) {
            if (matched_label && label_len > 0) snprintf(matched_label, label_len, "%s", k_retro[i]);
            return AF_APP_RETRO_GL_VK;
        }
    }

    if (matched_label && label_len > 0) snprintf(matched_label, label_len, "generic");
    return AF_APP_GENERIC;
}

AF_API int af_config_apply_app_profile(af_driver_config_t *cfg,
                                       af_app_profile_t app,
                                       af_diag_report_t *report) {
    if (!cfg) return -1;
    switch (app) {
        case AF_APP_SWITCH_EMU:
            cfg->dxvk_active = 0;
            cfg->tu_flags |= AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO | AF_TU_UNALIGNED_STORE;
            cfg->fd_features |= AF_FD_ASTC_DECODE | AF_FD_LRZ_DIR_TRACK | AF_FD_FS_TEX_PREFETCH;
            cfg->render_width = AF_DISPLAY_GAME_W;
            cfg->render_height = AF_DISPLAY_GAME_H;
            cfg->target_refresh_hz = 60;
            if (cfg->gpu_max_clk_mhz < 980) cfg->gpu_max_clk_mhz = 980;
            append_note(report, "Applied Switch emulator profile (ASTC+unaligned_store+60Hz)");
            return 0;

        case AF_APP_WINLATOR_PC:
            cfg->dxvk_active = 1;
            cfg->tu_flags |= AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO | AF_TU_FORCECBUF;
            cfg->vk_extensions |= AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL | AF_EXT_ROBUSTNESS2;
            cfg->render_width = AF_DISPLAY_GAME_W;
            cfg->render_height = AF_DISPLAY_GAME_H;
            cfg->target_refresh_hz = 60;
            cfg->gpu_max_clk_mhz = (cfg->cooling == AF_COOLING_PASSIVE) ? 980u : 1050u;
            append_note(report, "Applied Winlator/PC DXVK profile (forcecbuf+GPL+robustness2)");
            return 0;

        case AF_APP_RETRO_GL_VK:
            cfg->dxvk_active = 0;
            cfg->tu_flags |= AF_TU_GMEM | AF_TU_DYNAMIC;
            cfg->tu_flags &= ~AF_TU_UNALIGNED_STORE;
            cfg->gpu_max_clk_mhz = 820;
            cfg->tdp_limit_watts = 6.0f;
            cfg->target_refresh_hz = 120;
            append_note(report, "Applied Retro GL/VK eco profile (820MHz+6W+120Hz)");
            return 0;

        case AF_APP_GENERIC:
        default:
            return 0;
    }
}

AF_API int af_device_probe_runtime(af_runtime_stats_t *out) {
    if (!out) return -1;
    memset(out, 0, sizeof(*out));
    snprintf(out->governor_live, sizeof(out->governor_live), "unknown");

#if defined(__linux__) || defined(__ANDROID__)
    long nprocs = sysconf(_SC_NPROCESSORS_ONLN);
    out->cpu_online_count = (nprocs > 0) ? (uint32_t)nprocs : AF_CPU_CORE_COUNT;

    /* 1. Memory & Swap (/proc/meminfo) */
    FILE *mf = fopen("/proc/meminfo", "r");
    if (mf) {
        char line[160];
        while (fgets(line, sizeof(line), mf)) {
            unsigned long kb = 0;
            if (sscanf(line, "MemTotal: %lu kB", &kb) == 1) out->mem_total_mb = (uint32_t)(kb / 1024ul);
            else if (sscanf(line, "MemAvailable: %lu kB", &kb) == 1) out->mem_available_mb = (uint32_t)(kb / 1024ul);
            else if (sscanf(line, "SwapTotal: %lu kB", &kb) == 1) out->swap_total_mb = (uint32_t)(kb / 1024ul);
            else if (sscanf(line, "SwapFree: %lu kB", &kb) == 1) out->swap_free_mb = (uint32_t)(kb / 1024ul);
        }
        fclose(mf);
        out->probed_ok = 1;
    }

    /* 2. Check live CPU features for SVE (/proc/cpuinfo) */
    FILE *cf = fopen("/proc/cpuinfo", "r");
    if (cf) {
        char line[512];
        while (fgets(line, sizeof(line), cf)) {
            if (strncmp(line, "Features", 8) == 0 || strncmp(line, "flags", 5) == 0) {
                /* Token-exact match for "sve" or "sve2" */
                char *tok = strtok(line, " \\t\\r\\n:");
                while (tok) {
                    if (strcmp(tok, "sve") == 0 || strcmp(tok, "sve2") == 0) {
                        out->has_sve_live = 1;
                    }
                    tok = strtok(NULL, " \\t\\r\\n:");
                }
                break;
            }
        }
        fclose(cf);
    }

    /* 3. cpufreq governor & max frequencies */
    char buf[64];
    if (read_text_file_line("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor", buf, sizeof(buf)) == 0) {
        size_t glen = sizeof(out->governor_live) - 1;
        strncpy(out->governor_live, buf, glen);
        out->governor_live[glen] = '\\0';
    }
    if (read_text_file_line("/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq", buf, sizeof(buf)) == 0) {
        out->perf_max_mhz_live = (uint32_t)(strtoul(buf, NULL, 10) / 1000ul);
    }
    if (read_text_file_line("/sys/devices/system/cpu/cpu6/cpufreq/cpuinfo_max_freq", buf, sizeof(buf)) == 0) {
        out->prime_max_mhz_live = (uint32_t)(strtoul(buf, NULL, 10) / 1000ul);
    }

    /* 4. Best-effort max thermal reading (millidegrees C -> C) */
    float max_c = 0.0f;
    for (int z = 0; z < 16; ++z) {
        char zpath[96];
        snprintf(zpath, sizeof(zpath), "/sys/class/thermal/thermal_zone%d/temp", z);
        if (read_text_file_line(zpath, buf, sizeof(buf)) == 0) {
            long milli = strtol(buf, NULL, 10);
            if (milli > 15000 && milli < 120000) {
                float c = (float)milli / 1000.0f;
                if (c > max_c) max_c = c;
            }
        }
    }
    out->thermal_c_live = max_c;
#endif
    return out->probed_ok ? 0 : -1;
}

AF_API int af_config_adapt_runtime(af_driver_config_t *cfg,
                                   const af_runtime_stats_t *rt,
                                   af_diag_report_t *report) {
    if (!cfg || !rt || !rt->probed_ok) return -1;

    /* Adapt shader cache cap dynamically based on real live MemAvailable */
    if (rt->mem_available_mb > 0) {
        uint32_t target_gb = 4u;
        if (rt->mem_available_mb < 2048u) {
            target_gb = 2u;
        } else if (rt->mem_available_mb > 4096u && !cfg->zram_safe_mode) {
            target_gb = 6u;
        }
        if (cfg->shader_cache_max_gb > target_gb) {
            cfg->shader_cache_max_gb = target_gb;
            append_note(report, target_gb == 2u
                        ? "Live RAM low (<2GB) -> capped shader cache to 2GB"
                        : "Adapted shader cache cap to live RAM");
        }
    }

    /* Thermal protection if live skin/SoC temperature is already hot */
    if (cfg->cooling == AF_COOLING_PASSIVE && rt->thermal_c_live >= 46.0f && rt->thermal_c_live < 75.0f) {
        if (cfg->gpu_max_clk_mhz > 820u) {
            cfg->gpu_max_clk_mhz = 820u;
            cfg->tdp_limit_watts = 7.5f;
            append_note(report, "Live thermal >=46C -> throttled GPU cap to 820MHz/7.5W");
        }
    }

    return 0;
}

static uint32_t snap_ltpo_refresh_hz(uint32_t hz) {
    static const uint32_t rates[] = { 10u, 24u, 30u, 48u, 60u, 80u, 120u };
    uint32_t best = 120u;
    uint32_t best_diff = 0xFFFFFFFFu;
    for (size_t i = 0; i < sizeof(rates) / sizeof(rates[0]); ++i) {
        uint32_t diff = (hz > rates[i]) ? (hz - rates[i]) : (rates[i] - hz);
        if (diff < best_diff) {
            best_diff = diff;
            best = rates[i];
        }
    }
    return best;
}

AF_API void af_device_get_caps(af_device_caps_t *caps) {
    if (!caps) return;
    memset(caps, 0, sizeof(*caps));

    snprintf(caps->soc_name, sizeof(caps->soc_name), "%s", AF_SOC_NAME);
    snprintf(caps->abi, sizeof(caps->abi), "%s", AF_SOC_ABI);
    snprintf(caps->safe_isa, sizeof(caps->safe_isa), "%s", AF_CPU_ISA_SAFE);
    caps->has_sve = AF_CPU_HAS_SVE;
    snprintf(caps->governor, sizeof(caps->governor), "%s", AF_CPU_GOVERNOR);
    caps->prime_min_mhz = AF_CPU_PRIME_MIN_MHZ;
    caps->prime_max_mhz = AF_CPU_PRIME_MAX_MHZ;
    caps->perf_min_mhz  = AF_CPU_PERF_MIN_MHZ;
    caps->perf_max_mhz  = AF_CPU_PERF_MAX_MHZ;

    snprintf(caps->gpu_name, sizeof(caps->gpu_name), "%s", AF_GPU_NAME);
    snprintf(caps->gl_version_ref, sizeof(caps->gl_version_ref), "%s", AF_GL_VERSION_REF);
    caps->gl_max_texture_size      = AF_GL_MAX_TEXTURE_SIZE;
    caps->gl_max_msaa              = AF_GL_MAX_MSAA;
    caps->gl_compressed_fmts       = AF_GL_COMPRESSED_FMTS;
    caps->gl_extension_count       = AF_GL_EXTENSION_COUNT;
    caps->supports_astc            = 1;
    caps->supports_compute_shaders = 1;
    caps->supports_tessellation    = 1;

    caps->ram_total_gb  = AF_RAM_TOTAL_GB;
    caps->zram_total_mb = AF_ZRAM_TOTAL_MB;
    snprintf(caps->zram_algo, sizeof(caps->zram_algo), "%s", AF_ZRAM_ALGO);
    snprintf(caps->storage_fs, sizeof(caps->storage_fs), "%s", AF_STORAGE_FS);
    caps->storage_block_kb = AF_STORAGE_BLOCK_KB;

    caps->display_w      = AF_DISPLAY_NATIVE_W;
    caps->display_h      = AF_DISPLAY_NATIVE_H;
    caps->display_max_hz = AF_DISPLAY_MAX_HZ;
    snprintf(caps->ltpo_rates, sizeof(caps->ltpo_rates), "%s", AF_DISPLAY_LTPO_RATES);
    snprintf(caps->hdr_modes, sizeof(caps->hdr_modes), "%s", AF_DISPLAY_HDR_MODES);

    caps->audio_rate_hz       = AF_AUDIO_RATE_HZ;
    caps->audio_buffer_frames = AF_AUDIO_BUFFER_FRAMES;
    caps->audio_low_latency   = AF_AUDIO_LOW_LATENCY;
    caps->audio_unprocessed   = AF_AUDIO_UNPROCESSED;

    snprintf(caps->video_hw_decode, sizeof(caps->video_hw_decode), "%s", AF_VIDEO_HW_DECODE);
    snprintf(caps->video_hw_encode, sizeof(caps->video_hw_encode), "%s", AF_VIDEO_HW_ENCODE);
}

AF_API void af_config_init_default(af_driver_config_t *cfg) {
    if (!cfg) return;
    memset(cfg, 0, sizeof(*cfg));

    cfg->backend             = AF_BACKEND_TURNIP_A8XX;
    cfg->render_path         = AF_RENDER_GMEM_FORCED;
    cfg->cooling             = AF_COOLING_PASSIVE;
    cfg->dxvk_active         = 1;
    cfg->ubwc_enabled        = 1;
    cfg->lrz_enabled         = 1;
    cfg->concurrent_binning  = 1;
    cfg->compiler_threads    = AF_CPU_CORE_COUNT; /* All 8 Oryon cores */
    cfg->gpu_min_clk_mhz     = 320;
    cfg->gpu_max_clk_mhz     = 960;
    cfg->tdp_limit_watts     = 8.5f;
    cfg->thermal_ceiling_c   = 45.0f;

    cfg->tu_flags = AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO;
    cfg->ir3_debug = 0;
    cfg->vk_extensions = AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL | AF_EXT_ROBUSTNESS2 |
                         AF_EXT_FLOAT16_INT8 | AF_EXT_FSR | AF_EXT_DYNAMIC_RENDERING;
    cfg->fd_features = AF_FD_UBWC_FLAG_HINT | AF_FD_HW_MULTIVIEW | AF_FD_FS_TEX_PREFETCH |
                       AF_FD_ASTC_DECODE | AF_FD_LRZ_DIR_TRACK | AF_FD_Z24UINT_S8UINT |
                       AF_FD_8BIT_UBO;

    /* Full 8-core Oryon Phoenix L+M distribution + GPU render isolation + Hexagon NPU offload */
    cfg->physics_target       = AF_PHYSICS_CPU_ALL_CORES;
    cfg->physics_threads      = AF_CPU_CORE_COUNT;
    cfg->physics_cpu_mask     = AF_CPU_MASK_ALL;
    cfg->gpu_render_isolation = 1;
    cfg->npu_upscaling        = 1;
    cfg->npu_frame_assist     = 1;
    cfg->npu_shader_prefetch  = 1;
    cfg->npu_audio_dsp        = 1;
    cfg->npu_thermal_ai       = 1;
    cfg->npu_precision        = AF_NPU_MIXED;

    /* SM8750 DevCheck Pro verified subsystem defaults */
    cfg->shader_cache_max_gb  = 4;                  /* Safe for 2.38 GB free RAM + f2fs 46 GB free */
    cfg->zram_safe_mode       = 1;                  /* Avoid thrashing lzo-rle ZRAM */
    cfg->render_width         = AF_DISPLAY_GAME_W;  /* 1080x2340 keeps exact 19.5:9 ratio */
    cfg->render_height        = AF_DISPLAY_GAME_H;
    cfg->target_refresh_hz    = AF_DISPLAY_MAX_HZ;  /* 120 Hz LTPO peak */
    cfg->hdr_enabled          = 1;                  /* HDR10 / HLG / HDR10+ */
    cfg->audio_low_latency    = 1;                  /* 48 kHz / 144 frames / no unprocessed */
    cfg->hw_video_decode      = 1;                  /* AV1 / VP9 / HEVC / AVC HW decode */
}

AF_API int af_config_apply_device_tuning(af_driver_config_t *cfg, af_diag_report_t *report) {
    if (!cfg) return -1;

    /* Enforce ASTC decode & texture prefetch matching Adreno 830 GLES 3.2 V@0800.64.8 */
    if (!(cfg->fd_features & AF_FD_ASTC_DECODE)) {
        cfg->fd_features |= AF_FD_ASTC_DECODE;
        append_note(report, "Enabled HW ASTC decode for Adreno 830");
    }

    /* ZRAM-safe shader cache cap (12 GB RAM / 8.59 GB lzo-rle ZRAM / f2fs) */
    if (cfg->shader_cache_max_gb == 0) {
        cfg->shader_cache_max_gb = 4;
        append_note(report, "Initialized shader cache cap to 4 GB (f2fs/ZRAM safe)");
    } else if (cfg->zram_safe_mode && cfg->shader_cache_max_gb > 6) {
        cfg->shader_cache_max_gb = 4;
        append_note(report, "Capped shader cache to 4 GB to avoid lzo-rle ZRAM churn");
    } else if (cfg->shader_cache_max_gb > 12) {
        cfg->shader_cache_max_gb = 12;
        append_note(report, "Clamped shader cache to 12 GB (46 GB free f2fs)");
    }

    /* Render resolution sanity (19.5:9 family: 720x1560, 1080x2340, 1440x3120) */
    if (cfg->render_width == 0 || cfg->render_height == 0 ||
        cfg->render_width > AF_DISPLAY_NATIVE_W || cfg->render_height > AF_DISPLAY_NATIVE_H) {
        cfg->render_width  = AF_DISPLAY_GAME_W;
        cfg->render_height = AF_DISPLAY_GAME_H;
        append_note(report, "Set game render target to 1080x2340 (19.5:9 native ratio)");
    }

    /* Snap target refresh rate to hardware LTPO step */
    if (cfg->target_refresh_hz == 0) {
        cfg->target_refresh_hz = AF_DISPLAY_MAX_HZ;
    } else {
        uint32_t snapped = snap_ltpo_refresh_hz(cfg->target_refresh_hz);
        if (snapped != cfg->target_refresh_hz) {
            cfg->target_refresh_hz = snapped;
            append_note(report, "Snapped refresh rate to nearest LTPO step");
        }
    }

    return 0;
}

AF_API int af_config_resolve_issues(af_driver_config_t *cfg, af_diag_report_t *report) {
    if (!cfg) return -1;
    if (report) memset(report, 0, sizeof(*report));

    /* 1. Direct GMEM + SYSMEM conflict */
    if ((cfg->tu_flags & AF_TU_GMEM) && (cfg->tu_flags & AF_TU_SYSMEM)) {
        cfg->tu_flags &= ~AF_TU_SYSMEM;
        cfg->render_path = AF_RENDER_GMEM_FORCED;
        append_note(report, "Resolved gmem+sysmem conflict");
    } else if ((cfg->tu_flags & AF_TU_SYSMEM) || cfg->render_path == AF_RENDER_SYSMEM) {
        cfg->tu_flags &= ~AF_TU_SYSMEM;
        cfg->tu_flags |= AF_TU_GMEM;
        cfg->render_path = AF_RENDER_GMEM_FORCED;
        append_note(report, "Switched sysmem -> GMEM");
    }

    /* 2. Heavy debug flags that tank frame rate */
    if (cfg->tu_flags & (AF_TU_NOBIN | AF_TU_FLUSHALL)) {
        cfg->tu_flags &= ~(AF_TU_NOBIN | AF_TU_FLUSHALL);
        append_note(report, "Stripped nobin/flushall debug flags");
    }

    /* 3. UBWC v5 bandwidth compression */
    if (!cfg->ubwc_enabled || (cfg->tu_flags & AF_TU_NOUBWC)) {
        cfg->ubwc_enabled = 1;
        cfg->tu_flags &= ~AF_TU_NOUBWC;
        cfg->fd_features |= AF_FD_UBWC_FLAG_HINT;
        append_note(report, "Re-enabled UBWC v5");
    }

    /* 4. LRZ early depth rejection */
    if (!cfg->lrz_enabled || (cfg->tu_flags & AF_TU_NOLRZ)) {
        cfg->lrz_enabled = 1;
        cfg->tu_flags &= ~AF_TU_NOLRZ;
        cfg->fd_features |= AF_FD_LRZ_DIR_TRACK;
        append_note(report, "Re-enabled LRZ early depth");
    }

    /* 5. IR3 shader compiler bottlenecks */
    if (cfg->ir3_debug & (AF_IR3_SPILLALL | AF_IR3_NOPREAMBLE | AF_IR3_NOUBOOPT)) {
        cfg->ir3_debug &= ~(AF_IR3_SPILLALL | AF_IR3_NOPREAMBLE | AF_IR3_NOUBOOPT);
        append_note(report, "Cleared IR3 perf-penalty flags");
    }

    /* 6. DXVK/VKD3D required Vulkan extensions */
    if (cfg->dxvk_active) {
        uint32_t req = AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL | AF_EXT_ROBUSTNESS2;
        if ((cfg->vk_extensions & req) != req) {
            cfg->vk_extensions |= req;
            append_note(report, "Added required DXVK/VKD3D extensions");
        }
    }

    /* 7. Ray Query hardware feature match */
    if ((cfg->vk_extensions & AF_EXT_RAY_QUERY) && !(cfg->fd_features & AF_FD_RAY_TRACING)) {
        cfg->fd_features |= AF_FD_RAY_TRACING;
        append_note(report, "Enabled has_ray_tracing for VK_KHR_ray_query");
    }

    /* 8. Clamp GPU clock window & prevent narrow voltage lock */
    if (cfg->gpu_max_clk_mhz > AF_GPU_MAX_CLK_MHZ) {
        cfg->gpu_max_clk_mhz = AF_GPU_MAX_CLK_MHZ;
        append_note(report, "Clamped max clock to 1100 MHz");
    }
    if (cfg->gpu_min_clk_mhz < AF_GPU_MIN_CLK_MHZ) {
        cfg->gpu_min_clk_mhz = AF_GPU_MIN_CLK_MHZ;
        append_note(report, "Clamped min clock to 220 MHz");
    }
    if (cfg->gpu_min_clk_mhz + 80 > cfg->gpu_max_clk_mhz) {
        cfg->gpu_min_clk_mhz = (cfg->gpu_max_clk_mhz > 520) ? (cfg->gpu_max_clk_mhz - 300) : AF_GPU_MIN_CLK_MHZ;
        append_note(report, "Widened GPU clock window");
    }

    /* 9. Thermal safety under passive cooling */
    if (cfg->cooling == AF_COOLING_PASSIVE && cfg->tdp_limit_watts > 9.5f) {
        cfg->tdp_limit_watts = 8.5f;
        cfg->thermal_ceiling_c = 45.0f;
        append_note(report, "Lowered passive TDP cap to 8.5W");
    }

    /* 10. Force full 8-core Oryon Phoenix L+M distribution & GPU isolation */
    if (cfg->physics_target == AF_PHYSICS_GPU_LEGACY ||
        cfg->physics_cpu_mask != AF_CPU_MASK_ALL ||
        cfg->physics_threads != AF_CPU_CORE_COUNT) {
        cfg->physics_target = AF_PHYSICS_CPU_ALL_CORES;
        cfg->physics_cpu_mask = AF_CPU_MASK_ALL;
        cfg->physics_threads = AF_CPU_CORE_COUNT;
        cfg->gpu_render_isolation = 1;
        append_note(report, "Enabled all 8 CPU cores (0xFF) + GPU isolation");
    }

    if (cfg->compiler_threads != AF_CPU_CORE_COUNT) {
        cfg->compiler_threads = AF_CPU_CORE_COUNT;
        append_note(report, "Set IR3 compiler threads to 8");
    }

    /* 11. Apply verified SM8750 subsystem tuning (ZRAM/f2fs/LTPO/ASTC) */
    af_config_apply_device_tuning(cfg, report);

    return report ? report->issues_fixed : 0;
}

AF_API void af_sched_build_plan(const af_driver_config_t *cfg, af_sched_plan_t *plan) {
    if (!cfg || !plan) return;
    memset(plan, 0, sizeof(*plan));

    int active = 0;
    for (int i = 0; i < AF_CPU_CORE_COUNT; ++i) {
        int is_prime = (i >= 6);
        int in_mask = (cfg->physics_target != AF_PHYSICS_GPU_LEGACY) &&
                      ((cfg->physics_cpu_mask & (1u << i)) != 0);

        plan->cores[i].cpu_id = i;
        plan->cores[i].is_prime = (uint8_t)is_prime;
        plan->cores[i].min_mhz = is_prime ? AF_CPU_PRIME_MIN_MHZ : AF_CPU_PERF_MIN_MHZ;
        plan->cores[i].max_ghz_mhz = is_prime ? AF_CPU_PRIME_MAX_MHZ : AF_CPU_PERF_MAX_MHZ;
        plan->cores[i].active = (uint8_t)in_mask;

        if (in_mask) {
            active++;
            int base = (cfg->physics_cpu_mask == AF_CPU_MASK_ALL)
                       ? (is_prime ? 74 : 66)
                       : (is_prime ? 88 : 78);
            float scale = 0.72f + (float)cfg->physics_threads * 0.045f;
            if (scale > 1.08f) scale = 1.08f;
            int pct = (int)(base * scale + 0.5f);
            if (pct > 96) pct = 96;
            plan->cores[i].load_pct = (uint8_t)pct;
            snprintf(plan->cores[i].role, sizeof(plan->cores[i].role),
                     is_prime ? "Physics+Main (Phoenix L)" : "Physics+IR3 (Phoenix M)");
        } else {
            plan->cores[i].load_pct = (uint8_t)(is_prime ? 16 : 10);
            snprintf(plan->cores[i].role, sizeof(plan->cores[i].role), "Idle / OS");
        }
    }

    plan->active_cpu_cores = active;

    int npu_tasks = 0;
    if (cfg->npu_upscaling)       npu_tasks += 5;
    if (cfg->npu_frame_assist)    npu_tasks += 4;
    if (cfg->npu_shader_prefetch) npu_tasks += 3;
    if (cfg->npu_audio_dsp)       npu_tasks += 3;
    if (cfg->npu_thermal_ai)      npu_tasks += 2;
    if (npu_tasks > 22) npu_tasks = 22;

    plan->npu_share_pct = npu_tasks;
    plan->cpu_share_pct = (cfg->physics_target == AF_PHYSICS_GPU_LEGACY) ? 14 :
                          (cfg->physics_target == AF_PHYSICS_CPU_PERF_ONLY) ? 28 : 34;
    if (cfg->gpu_render_isolation && cfg->physics_target != AF_PHYSICS_GPU_LEGACY) {
        plan->cpu_share_pct += 2;
    }
    plan->gpu_share_pct = 100 - plan->cpu_share_pct - plan->npu_share_pct;
    if (plan->gpu_share_pct < 40) plan->gpu_share_pct = 40;

    int base_gpu = (cfg->physics_target == AF_PHYSICS_GPU_LEGACY) ? 92 : 75;
    for (int s = 0; s < AF_GPU_SLICE_COUNT; ++s) {
        plan->slices[s].slice_id = s;
        plan->slices[s].gmem_mb = AF_GPU_GMEM_TOTAL_MB / AF_GPU_SLICE_COUNT;
        plan->slices[s].load_pct = (uint8_t)(base_gpu - (s == 1 ? 2 : s == 2 ? 1 : 0));
    }
}

AF_API int af_sched_apply_affinity_mask(uint32_t mask) {
#if defined(__linux__) || defined(__ANDROID__)
    cpu_set_t set;
    CPU_ZERO(&set);
    long nprocs = sysconf(_SC_NPROCESSORS_ONLN);
    if (nprocs <= 0) nprocs = AF_CPU_CORE_COUNT;
    int applied = 0;
    for (int i = 0; i < nprocs && i < 32; ++i) {
        if (mask & (1u << i)) {
            CPU_SET(i, &set);
            applied++;
        }
    }
    if (applied == 0) return -1;
    return sched_setaffinity(0, sizeof(set), &set);
#else
    (void)mask;
    return -1;
#endif
}

AF_API int af_format_tu_debug(const af_driver_config_t *cfg, char *out, size_t out_len) {
    if (!cfg || !out || out_len < 2) return -1;
    out[0] = '\\0';
    if (cfg->tu_flags & AF_TU_NOCONFORM)       append_token(out, out_len, "noconform", ',');
    if (cfg->tu_flags & AF_TU_GMEM)            append_token(out, out_len, "gmem", ',');
    if (cfg->tu_flags & AF_TU_SYSMEM)          append_token(out, out_len, "sysmem", ',');
    if (cfg->tu_flags & AF_TU_NOBIN)           append_token(out, out_len, "nobin", ',');
    if (cfg->tu_flags & AF_TU_FLUSHALL)        append_token(out, out_len, "flushall", ',');
    if (cfg->tu_flags & AF_TU_NOUBWC)          append_token(out, out_len, "noubwc", ',');
    if (cfg->tu_flags & AF_TU_NOLRZ)           append_token(out, out_len, "nolrz", ',');
    if (cfg->tu_flags & AF_TU_NOLRZFC)         append_token(out, out_len, "nolrzfc", ',');
    if (cfg->tu_flags & AF_TU_FORCECBUF)       append_token(out, out_len, "forcecbuf", ',');
    if (cfg->tu_flags & AF_TU_UNALIGNED_STORE) append_token(out, out_len, "unaligned_store", ',');
    if (cfg->tu_flags & AF_TU_DYNAMIC)         append_token(out, out_len, "dynamic", ',');
    if (cfg->tu_flags & AF_TU_HIPRIO)          append_token(out, out_len, "hiprio", ',');
    if (out[0] == '\\0') append_token(out, out_len, "gmem", ',');
    return 0;
}

AF_API int af_format_fd_features(const af_driver_config_t *cfg, char *out, size_t out_len) {
    if (!cfg || !out || out_len < 2) return -1;
    out[0] = '\\0';
    if (cfg->fd_features & AF_FD_UBWC_FLAG_HINT)  append_token(out, out_len, "enable_tp_ubwc_flag_hint=1", ':');
    if (cfg->fd_features & AF_FD_HW_MULTIVIEW)    append_token(out, out_len, "has_hw_multiview=1", ':');
    if (cfg->fd_features & AF_FD_FS_TEX_PREFETCH) append_token(out, out_len, "has_fs_tex_prefetch=1", ':');
    if (cfg->fd_features & AF_FD_ASTC_DECODE)     append_token(out, out_len, "has_sampler_astc_decode_mode=1", ':');
    if (cfg->fd_features & AF_FD_LRZ_DIR_TRACK)   append_token(out, out_len, "has_lrz_dir_tracking=1", ':');
    if (cfg->fd_features & AF_FD_Z24UINT_S8UINT)  append_token(out, out_len, "has_z24uint_s8uint=1", ':');
    if (cfg->fd_features & AF_FD_8BIT_UBO)        append_token(out, out_len, "has_8bit_ubo=1", ':');
    if (cfg->fd_features & AF_FD_RAY_TRACING)     append_token(out, out_len, "has_ray_tracing=1", ':');
    return 0;
}

AF_API int af_format_ir3_debug(const af_driver_config_t *cfg, char *out, size_t out_len) {
    if (!cfg || !out || out_len < 2) return -1;
    out[0] = '\\0';
    if (cfg->ir3_debug & AF_IR3_SPILLALL)   append_token(out, out_len, "spillall", ',');
    if (cfg->ir3_debug & AF_IR3_NOPREAMBLE) append_token(out, out_len, "nopreamble", ',');
    if (cfg->ir3_debug & AF_IR3_NOUBOOPT)   append_token(out, out_len, "nouboopt", ',');
    if (cfg->ir3_debug & AF_IR3_NOFP16)     append_token(out, out_len, "nofp16", ',');
    return 0;
}
`,"../../native/src/adrenoforge_cli.c":`#define _POSIX_C_SOURCE 200809L
#include "adreno830_driver.h"

#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

static void print_usage(const char *prog) {
    printf("AdrenoForge 8E Native CLI (Snapdragon 8 Elite / SM8750 / Adreno 830)\\n");
    printf("Usage:\\n");
    printf("  %s --device               Show verified SM8750 hardware compatibility profile\\n", prog);
    printf("  %s --probe                Probe live RAM/ZRAM/CPU/governor/thermal & SVE state\\n", prog);
    printf("  %s --app <name>           Preview auto-detected emulator/game profile\\n", prog);
    printf("  %s --plan                 Show full 8-core Oryon Phoenix L+M + 3-slice GPU + NPU plan\\n", prog);
    printf("  %s --env                  Print sanitized Turnip / IR3 / Subsystem / All-Core env vars\\n", prog);
    printf("  %s --tune-script          Emit safe root/ADB tuning script (walt, f2fs, 1080x2340)\\n", prog);
    printf("  %s --clean-cache <dir>    Safely clear stale Mesa/DXVK shader cache files in <dir>\\n", prog);
    printf("  %s --scan <nsp_dir>       Scan .nsp PFS0 headers and print unified Turnip config\\n", prog);
    printf("  %s --config <file.conf>   Load runtime overrides before resolving & printing\\n", prog);
}

static int ends_with(const char *s, const char *suffix) {
    size_t sl = strlen(s), xl = strlen(suffix);
    return (sl >= xl) && (strcmp(s + sl - xl, suffix) == 0);
}

static int clean_shader_cache_dir(const char *dir_path) {
    if (!dir_path || dir_path[0] != '/' || strcmp(dir_path, "/") == 0 || strstr(dir_path, "..") != NULL) {
        fprintf(stderr, "ERROR: Refusing unsafe cache directory path: %s\\n", dir_path ? dir_path : "(null)");
        return -1;
    }
    DIR *dp = opendir(dir_path);
    if (!dp) {
        fprintf(stderr, "ERROR: Unable to open cache directory: %s\\n", dir_path);
        return -1;
    }

    int removed = 0;
    struct dirent *ent;
    char full[512];
    while ((ent = readdir(dp)) != NULL) {
        if (strcmp(ent->d_name, ".") == 0 || strcmp(ent->d_name, "..") == 0) continue;
        int match = ends_with(ent->d_name, ".dxvk-cache") ||
                    ends_with(ent->d_name, ".toc") ||
                    ends_with(ent->d_name, ".vkcache") ||
                    ends_with(ent->d_name, ".foz") ||
                    strstr(ent->d_name, "mesa_shader_cache") != NULL;
        if (!match) continue;
        snprintf(full, sizeof(full), "%s/%s", dir_path, ent->d_name);
        struct stat st;
        if (lstat(full, &st) == 0 && S_ISREG(st.st_mode)) {
            if (unlink(full) == 0) {
                removed++;
            }
        }
    }
    closedir(dp);
    printf("[cache] Removed %d stale shader cache files from %s\\n", removed, dir_path);
    return removed;
}

static void print_probe_report(const af_runtime_stats_t *rt, const af_driver_config_t *cfg) {
    printf("\\n[probe] Live Runtime Hardware Telemetry\\n");
    if (!rt->probed_ok) {
        printf("  Status         : Unavailable on this platform\\n");
        return;
    }
    printf("  Online CPUs    : %u\\n", (unsigned)rt->cpu_online_count);
    printf("  Live SVE Flag  : %s\\n", rt->has_sve_live ? "detected" : "absent (ARMv8.7-A safe mode enforced)");
    printf("  Governor       : %s\\n", rt->governor_live);
    if (rt->perf_max_mhz_live || rt->prime_max_mhz_live) {
        printf("  Max Clocks     : cpu0=%u MHz | cpu6=%u MHz\\n",
               (unsigned)rt->perf_max_mhz_live, (unsigned)rt->prime_max_mhz_live);
    }
    printf("  Live RAM       : %u MB available / %u MB total\\n",
           (unsigned)rt->mem_available_mb, (unsigned)rt->mem_total_mb);
    printf("  Live Swap/ZRAM : %u MB free / %u MB total\\n",
           (unsigned)rt->swap_free_mb, (unsigned)rt->swap_total_mb);
    printf("  Max Thermal    : %.1f C\\n", (double)rt->thermal_c_live);
    printf("  Adapted Config : shaderCacheCap=%u GB | gpuMaxClk=%u MHz | tdp=%.1f W\\n",
           (unsigned)cfg->shader_cache_max_gb,
           (unsigned)cfg->gpu_max_clk_mhz,
           (double)cfg->tdp_limit_watts);
}

static void print_device_report(const af_driver_config_t *cfg) {
    af_device_caps_t c;
    af_device_get_caps(&c);
    printf("\\n[device] Verified Hardware Compatibility Profile (%s)\\n", c.soc_name);
    printf("  ABI / Safe ISA : %s | -march=%s (SVE=%s)\\n",
           c.abi, c.safe_isa, c.has_sve ? "yes" : "NO — SVE disabled to prevent SIGILL");
    printf("  CPU Clusters   : 6x Oryon Phoenix M (%u-%u MHz) + 2x Oryon Phoenix L (%u-%u MHz) | gov=%s\\n",
           c.perf_min_mhz, c.perf_max_mhz, c.prime_min_mhz, c.prime_max_mhz, c.governor);
    printf("  GPU / GL Ref   : %s | %s | EGL %s\\n",
           c.gpu_name, c.gl_version_ref, AF_EGL_VERSION_REF);
    printf("  GLES Limits    : maxTex=%u | maxMSAA=%u | compressedFmts=%u | extensions=%u | ASTC/Compute/Tess=yes\\n",
           c.gl_max_texture_size, c.gl_max_msaa, c.gl_compressed_fmts, c.gl_extension_count);
    printf("  Memory / ZRAM  : %u GB RAM + %u MB ZRAM (%s) | zram_safe=%u | shaderCacheCap=%u GB\\n",
           c.ram_total_gb, c.zram_total_mb, c.zram_algo,
           (unsigned)cfg->zram_safe_mode, (unsigned)cfg->shader_cache_max_gb);
    printf("  Storage        : %s (%u kB block) | /data free ~%u GB\\n",
           c.storage_fs, c.storage_block_kb, (unsigned)AF_STORAGE_DATA_FREE_GB);
    printf("  Display / LTPO : native %ux%u | game %ux%u @ %u Hz | LTPO=[%s] | HDR=[%s]\\n",
           c.display_w, c.display_h, (unsigned)cfg->render_width, (unsigned)cfg->render_height,
           (unsigned)cfg->target_refresh_hz, c.ltpo_rates, c.hdr_modes);
    printf("  Audio          : %u Hz | %u frames | lowLatency=%s | unprocessed=%s\\n",
           c.audio_rate_hz, c.audio_buffer_frames,
           c.audio_low_latency ? "yes" : "no",
           c.audio_unprocessed ? "yes" : "no");
    printf("  Video Codecs   : HW decode=[%s] | HW encode=[%s]\\n",
           c.video_hw_decode, c.video_hw_encode);
}

static void print_tune_script(const af_driver_config_t *cfg) {
    printf("\\n#!/system/bin/sh\\n");
    printf("# AdrenoForge 8E Safe Tuning Helper — SM8750 (Verified DevCheck Pro)\\n");
    printf("# Run via ADB shell (wm/settings work without root; cpufreq/kgsl require root).\\n");
    printf("echo '[1/4] CPU governor check (walt) — Oryon Phoenix M [0..5] & L [6..7]'\\n");
    printf("for c in 0 1 2 3 4 5; do\\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor ] && echo walt > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor\\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq\\n", (unsigned)AF_CPU_PERF_MIN_MHZ);
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq\\n", (unsigned)AF_CPU_PERF_MAX_MHZ);
    printf("done\\n");
    printf("for c in 6 7; do\\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor ] && echo walt > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor\\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq\\n", (unsigned)AF_CPU_PRIME_MIN_MHZ);
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq\\n", (unsigned)AF_CPU_PRIME_MAX_MHZ);
    printf("done\\n");
    printf("echo '[2/4] Adreno 830 KGSL clock bounds (%u-%u MHz)'\\n",
           (unsigned)cfg->gpu_min_clk_mhz, (unsigned)cfg->gpu_max_clk_mhz);
    printf("KGSL=/sys/class/kgsl/kgsl-3d0/devfreq\\n");
    printf("[ -w \\"$KGSL/min_freq\\" ] && echo %u000000 > \\"$KGSL/min_freq\\"\\n", (unsigned)cfg->gpu_min_clk_mhz);
    printf("[ -w \\"$KGSL/max_freq\\" ] && echo %u000000 > \\"$KGSL/max_freq\\"\\n", (unsigned)cfg->gpu_max_clk_mhz);
    printf("echo '[3/4] Optional game render scale (keeps 19.5:9 ratio; revert: wm size reset)'\\n");
    printf("# wm size %ux%u\\n", (unsigned)cfg->render_width, (unsigned)cfg->render_height);
    printf("echo '[4/4] Done (MESA_SHADER_CACHE_MAX_SIZE=%uG, f2fs/ZRAM safe).'\\n",
           (unsigned)cfg->shader_cache_max_gb);
}

int main(int argc, char **argv) {
    af_driver_config_t cfg;
    af_config_init_default(&cfg);

    int show_device = 0;
    int show_probe = 0;
    int show_plan = 0;
    int show_env = 0;
    int show_tune = 0;
    const char *scan_dir = NULL;
    const char *cfg_file = NULL;
    const char *app_name = NULL;
    const char *clean_dir = NULL;

    for (int i = 1; i < argc; ++i) {
        if (strcmp(argv[i], "--device") == 0) {
            show_device = 1;
        } else if (strcmp(argv[i], "--probe") == 0) {
            show_probe = 1;
        } else if (strcmp(argv[i], "--plan") == 0) {
            show_plan = 1;
        } else if (strcmp(argv[i], "--env") == 0) {
            show_env = 1;
        } else if (strcmp(argv[i], "--tune-script") == 0) {
            show_tune = 1;
        } else if (strcmp(argv[i], "--app") == 0 && i + 1 < argc) {
            app_name = argv[++i];
        } else if (strcmp(argv[i], "--clean-cache") == 0 && i + 1 < argc) {
            clean_dir = argv[++i];
        } else if (strcmp(argv[i], "--scan") == 0 && i + 1 < argc) {
            scan_dir = argv[++i];
        } else if (strcmp(argv[i], "--config") == 0 && i + 1 < argc) {
            cfg_file = argv[++i];
        } else if (strcmp(argv[i], "-h") == 0 || strcmp(argv[i], "--help") == 0) {
            print_usage(argv[0]);
            return 0;
        }
    }

    if (clean_dir) {
        return clean_shader_cache_dir(clean_dir) >= 0 ? 0 : 1;
    }

    if (!show_device && !show_probe && !show_plan && !show_env && !show_tune && !scan_dir && !app_name) {
        show_device = 1;
        show_probe = 1;
        show_plan = 1;
        show_env = 1;
    }

    af_diag_report_t report;
    memset(&report, 0, sizeof(report));

    af_runtime_stats_t rt;
    if (af_device_probe_runtime(&rt) == 0) {
        af_config_adapt_runtime(&cfg, &rt, &report);
    }

    if (app_name) {
        char label[48];
        af_app_profile_t app = af_detect_app_profile(app_name, label, sizeof(label));
        af_config_apply_app_profile(&cfg, app, &report);
        printf("[app] Input='%s' -> matched='%s' (profile=%s)\\n",
               app_name, label, af_app_profile_name(app));
    }

    if (cfg_file) {
        int rc = af_icd_load_config_file(cfg_file, &cfg);
        printf("[config] Loaded %d overrides from %s\\n", rc >= 0 ? rc : 0, cfg_file);
    }

    if (scan_dir) {
        af_nsp_info_t games[64];
        int found = af_nsp_scan_directory(scan_dir, &cfg, games, 64);
        if (found < 0) {
            fprintf(stderr, "ERROR: Unable to scan directory: %s\\n", scan_dir);
            return 1;
        }
        printf("[nsp] Scanned %d valid PFS0 (.nsp) packages in %s:\\n", found, scan_dir);
        for (int i = 0; i < found; ++i) {
            printf("  - %s | TitleID=%s | NCA=%u | DB=%s\\n",
                   games[i].game_title,
                   games[i].title_id[0] ? games[i].title_id : "UNKNOWN",
                   games[i].nca_count,
                   games[i].matched_db ? "matched" : "generic");
        }
    }

    af_diag_report_t san_report;
    af_config_resolve_issues(&cfg, &san_report);
    if (report.issues_fixed > 0) {
        printf("[adapt] %s\\n", report.summary);
    }
    if (san_report.issues_fixed > 0) {
        printf("[sanitize] Auto-fixed %d issues: %s\\n", san_report.issues_fixed, san_report.summary);
    }

    if (show_device) print_device_report(&cfg);
    if (show_probe)  print_probe_report(&rt, &cfg);

    if (show_plan) {
        af_sched_plan_t plan;
        af_sched_build_plan(&cfg, &plan);
        printf("\\n[plan] SoC=%s | GPU=%s | Active CPU Cores=%d/%d | CPU=%d%% GPU=%d%% NPU=%d%%\\n",
               AF_SOC_NAME, AF_GPU_NAME, plan.active_cpu_cores, AF_CPU_CORE_COUNT,
               plan.cpu_share_pct, plan.gpu_share_pct, plan.npu_share_pct);
        for (int i = 0; i < AF_CPU_CORE_COUNT; ++i) {
            printf("  CPU%d (%u-%u MHz): %3u%% [%s]\\n",
                   plan.cores[i].cpu_id,
                   plan.cores[i].min_mhz,
                   plan.cores[i].max_ghz_mhz,
                   plan.cores[i].load_pct,
                   plan.cores[i].role);
        }
        for (int s = 0; s < AF_GPU_SLICE_COUNT; ++s) {
            printf("  GPU Slice %d (%d MB GMEM): %3u%%\\n",
                   plan.slices[s].slice_id,
                   plan.slices[s].gmem_mb,
                   plan.slices[s].load_pct);
        }
    }

    if (show_env) {
        char tu_buf[256], fd_buf[512], ir3_buf[128];
        af_format_tu_debug(&cfg, tu_buf, sizeof(tu_buf));
        af_format_fd_features(&cfg, fd_buf, sizeof(fd_buf));
        af_format_ir3_debug(&cfg, ir3_buf, sizeof(ir3_buf));
        printf("\\n[env] Ready for Turnip / Winlator / Eden:\\n");
        printf("export TU_DEBUG=\\"%s\\"\\n", tu_buf);
        printf("export FD_DEV_FEATURES=\\"%s\\"\\n", fd_buf);
        printf("export IR3_SHADER_DEBUG=\\"%s\\"\\n", ir3_buf);
        printf("export MESA_SHADER_CACHE_MAX_SIZE=\\"%uG\\"\\n", (unsigned)cfg.shader_cache_max_gb);
        printf("export AF_CPU_ISA=\\"%s\\"\\n", AF_CPU_ISA_SAFE);
        printf("export AF_CPU_HAS_SVE=\\"0\\"\\n");
        printf("export AF_CPU_GOVERNOR=\\"%s\\"\\n", AF_CPU_GOVERNOR);
        printf("export AF_PRIME_MAX_MHZ=\\"%u\\"\\n", (unsigned)AF_CPU_PRIME_MAX_MHZ);
        printf("export AF_PERF_MAX_MHZ=\\"%u\\"\\n", (unsigned)AF_CPU_PERF_MAX_MHZ);
        printf("export AF_DISPLAY_MODE=\\"%ux%u@%u\\"\\n",
               (unsigned)cfg.render_width, (unsigned)cfg.render_height, (unsigned)cfg.target_refresh_hz);
        printf("export AF_LTPO_RATES=\\"%s\\"\\n", AF_DISPLAY_LTPO_RATES);
        printf("export AF_HDR_MODES=\\"%s\\"\\n", cfg.hdr_enabled ? AF_DISPLAY_HDR_MODES : "SDR");
        printf("export AAUDIO_SAMPLE_RATE=\\"48000\\"\\n");
        printf("export AAUDIO_BUFFER_FRAMES=\\"144\\"\\n");
        printf("export AF_AUDIO_UNPROCESSED=\\"0\\"\\n");
        printf("export AF_VIDEO_HW_DECODE=\\"%s\\"\\n", cfg.hw_video_decode ? AF_VIDEO_HW_DECODE : "SW");
        printf("export AF_VIDEO_HW_ENCODE=\\"%s\\"\\n", cfg.hw_video_decode ? AF_VIDEO_HW_ENCODE : "SW");
        printf("export AF_ZRAM_ALGO=\\"%s\\"\\n", AF_ZRAM_ALGO);
        printf("export AF_STORAGE_FS=\\"%s\\"\\n", AF_STORAGE_FS);
        printf("export CPU_PHYSICS_AFFINITY=\\"0x%X\\"\\n", (unsigned)cfg.physics_cpu_mask);
        printf("export CPU_PHYSICS_THREADS=\\"%u\\"\\n", (unsigned)cfg.physics_threads);
        printf("export CPU_ALL_CORES_BALANCE=\\"%d\\"\\n",
               (cfg.physics_cpu_mask == AF_CPU_MASK_ALL && cfg.physics_threads == AF_CPU_CORE_COUNT) ? 1 : 0);
        printf("export OMP_NUM_THREADS=\\"%u\\"\\n", (unsigned)cfg.physics_threads);
        printf("export QNN_HTP_ENABLE=\\"%d\\"\\n",
               (cfg.npu_upscaling || cfg.npu_frame_assist || cfg.npu_shader_prefetch || cfg.npu_audio_dsp || cfg.npu_thermal_ai) ? 1 : 0);
    }

    if (show_tune) {
        print_tune_script(&cfg);
    }

    return 0;
}
`,"../../native/src/vulkan_icd_shim.c":`#define _GNU_SOURCE
#include "adreno830_driver.h"

#include <dlfcn.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef int     (*pfn_negotiate_t)(uint32_t *pVersion);
typedef void   *(*pfn_get_inst_proc_t)(void *instance, const char *pName);
typedef void   *(*pfn_get_phys_proc_t)(void *instance, const char *pName);
typedef int32_t (*pfn_vk_create_device_t)(void *physicalDevice,
                                          const void *pCreateInfo,
                                          const void *pAllocator,
                                          void **pDevice);
typedef int32_t (*pfn_vk_enum_dev_ext_t)(void *physicalDevice,
                                         const char *pLayerName,
                                         uint32_t *pPropertyCount,
                                         void *pProperties);

static void                   *g_backend_handle    = NULL;
static pfn_negotiate_t         g_real_negotiate    = NULL;
static pfn_get_inst_proc_t     g_real_get_inst     = NULL;
static pfn_get_phys_proc_t     g_real_get_phys     = NULL;
static pfn_vk_create_device_t  g_real_create_dev   = NULL;
static pfn_vk_enum_dev_ext_t   g_real_enum_dev_ext = NULL;

static af_driver_config_t      g_active_cfg;
static af_runtime_stats_t      g_runtime_stats;
static af_icd_counters_t       g_counters;
static int                     g_initialized       = 0;
static pthread_mutex_t         g_init_lock         = PTHREAD_MUTEX_INITIALIZER;

static int af_log_enabled(void) {
    const char *v = getenv("AF_LOG");
    return (v && v[0] == '1');
}

AF_API const char *af_icd_active_backend_so(const af_driver_config_t *cfg) {
    if (!cfg) return "libvulkan_freedreno.so";
    switch (cfg->backend) {
        case AF_BACKEND_QUALCOMM_V800:
            return "vulkan.ad0830.so";
        case AF_BACKEND_HYBRID_ZINK:
            return "libvulkan_zink_ad830.so";
        case AF_BACKEND_TURNIP_A8XX:
        default:
            return "libvulkan_freedreno.so";
    }
}

AF_API void af_icd_get_counters(af_icd_counters_t *out) {
    if (!out) return;
    *out = g_counters;
}

AF_API int af_icd_apply_profile_env(const af_driver_config_t *cfg, af_diag_report_t *report) {
    if (!cfg) return -1;

    af_driver_config_t clean = *cfg;
    af_config_resolve_issues(&clean, report);
    g_active_cfg = clean;

    char tu_buf[256];
    char fd_buf[512];
    char ir3_buf[128];
    char num_buf[32];

    af_format_tu_debug(&clean, tu_buf, sizeof(tu_buf));
    af_format_fd_features(&clean, fd_buf, sizeof(fd_buf));
    af_format_ir3_debug(&clean, ir3_buf, sizeof(ir3_buf));

    setenv("ADRENO_FORGE_ACTIVE", "1", 1);
    setenv("AF_EXEC_MODE", "on_demand", 1);
    setenv("TU_DEBUG", tu_buf, 1);
    setenv("FD_DEV_FEATURES", fd_buf, 1);
    setenv("IR3_SHADER_DEBUG", ir3_buf, 1);
    setenv("TU_BREADCRUMBS", "0", 1);
    setenv("TU_CONCURRENT_BINNING", clean.concurrent_binning ? "1" : "0", 1);
    setenv("TU_LRZ_MODE", clean.lrz_enabled ? "full_fast_clear" : "disabled", 1);
    setenv("TU_UBWC_PROFILE", clean.ubwc_enabled ? "ubwc_v5" : "disabled", 1);
    snprintf(num_buf, sizeof(num_buf), "%uG", (unsigned)(clean.shader_cache_max_gb ? clean.shader_cache_max_gb : 4u));
    setenv("MESA_SHADER_CACHE_MAX_SIZE", num_buf, 1);
    setenv("MESA_GLTHREAD", "true", 1);

    /* Verified SM8750 CPU ISA (NO SVE!), walt governor & Oryon Phoenix L/M bounds */
    setenv("AF_CPU_ISA", AF_CPU_ISA_SAFE, 1);
    setenv("AF_CPU_HAS_SVE", "0", 1);
    setenv("AF_CPU_GOVERNOR", g_runtime_stats.probed_ok && g_runtime_stats.governor_live[0] != '\\0' &&
           strcmp(g_runtime_stats.governor_live, "unknown") != 0
           ? g_runtime_stats.governor_live : AF_CPU_GOVERNOR, 1);
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)AF_CPU_PRIME_MAX_MHZ);
    setenv("AF_PRIME_MAX_MHZ", num_buf, 1);
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)AF_CPU_PERF_MAX_MHZ);
    setenv("AF_PERF_MAX_MHZ", num_buf, 1);

    /* Live runtime telemetry hints (when probed successfully) */
    if (g_runtime_stats.probed_ok) {
        snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)g_runtime_stats.mem_available_mb);
        setenv("AF_LIVE_MEM_AVAIL_MB", num_buf, 1);
        snprintf(num_buf, sizeof(num_buf), "%.1f", (double)g_runtime_stats.thermal_c_live);
        setenv("AF_LIVE_THERMAL_C", num_buf, 1);
    }
    if (g_counters.detected_app[0] != '\\0') {
        setenv("AF_DETECTED_APP", g_counters.detected_app, 1);
    }

    /* GPU GLES 3.2 reference, Memory/ZRAM & Storage hints */
    setenv("AF_GL_REF", "V@0800.64.8", 1);
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)AF_RAM_TOTAL_GB);
    setenv("AF_MEM_TOTAL_GB", num_buf, 1);
    setenv("AF_ZRAM_ALGO", AF_ZRAM_ALGO, 1);
    setenv("AF_ZRAM_SAFE", clean.zram_safe_mode ? "1" : "0", 1);
    setenv("AF_STORAGE_FS", AF_STORAGE_FS, 1);

    /* Display (1440x3120 LTPO 10-120 Hz, HDR10/HLG/HDR10+) hints */
    char mode_buf[64];
    snprintf(mode_buf, sizeof(mode_buf), "%ux%u@%u",
             (unsigned)clean.render_width,
             (unsigned)clean.render_height,
             (unsigned)clean.target_refresh_hz);
    setenv("AF_DISPLAY_MODE", mode_buf, 1);
    setenv("AF_DISPLAY_FALLBACK_MODES", "1080x2340,720x1560", 1);
    setenv("AF_LTPO_RATES", AF_DISPLAY_LTPO_RATES, 1);
    setenv("AF_HDR_MODES", clean.hdr_enabled ? AF_DISPLAY_HDR_MODES : "SDR", 1);

    /* Audio (48 kHz / 144 frames / low-latency, no unprocessed source) hints */
    if (clean.audio_low_latency) {
        setenv("AAUDIO_SAMPLE_RATE", "48000", 1);
        setenv("AAUDIO_BUFFER_FRAMES", "144", 1);
        setenv("AF_AUDIO_LOW_LATENCY", "1", 1);
    } else {
        unsetenv("AAUDIO_SAMPLE_RATE");
        unsetenv("AAUDIO_BUFFER_FRAMES");
        setenv("AF_AUDIO_LOW_LATENCY", "0", 1);
    }
    setenv("AF_AUDIO_UNPROCESSED", "0", 1);

    /* Hardware video codec capability hints (emulator / wrapper integration) */
    setenv("AF_VIDEO_HW_DECODE", clean.hw_video_decode ? AF_VIDEO_HW_DECODE : "SW", 1);
    setenv("AF_VIDEO_HW_ENCODE", clean.hw_video_decode ? AF_VIDEO_HW_ENCODE : "SW", 1);

    /* Full 8-core Oryon Phoenix L+M CPU distribution + GPU render isolation */
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)clean.physics_threads);
    setenv("CPU_PHYSICS_THREADS", num_buf, 1);
    setenv("OMP_NUM_THREADS", num_buf, 1);

    snprintf(num_buf, sizeof(num_buf), "0x%X", (unsigned)clean.physics_cpu_mask);
    setenv("CPU_PHYSICS_AFFINITY", num_buf, 1);
    setenv("CPU_ALL_CORES_BALANCE",
           (clean.physics_cpu_mask == AF_CPU_MASK_ALL && clean.physics_threads == AF_CPU_CORE_COUNT)
           ? "1" : "0", 1);
    setenv("GPU_RENDER_ISOLATION", clean.gpu_render_isolation ? "1" : "0", 1);

    /* Hexagon HTP NPU offload flags (QNN) */
    int npu_on = clean.npu_upscaling || clean.npu_frame_assist ||
                 clean.npu_shader_prefetch || clean.npu_audio_dsp || clean.npu_thermal_ai;
    setenv("QNN_HTP_ENABLE", npu_on ? "1" : "0", 1);
    setenv("QNN_UPSCALING", clean.npu_upscaling ? "1" : "0", 1);
    setenv("QNN_FRAME_ASSIST", clean.npu_frame_assist ? "1" : "0", 1);
    setenv("QNN_SHADER_PREFETCH", clean.npu_shader_prefetch ? "1" : "0", 1);
    setenv("QNN_AUDIO_DSP", clean.npu_audio_dsp ? "1" : "0", 1);
    setenv("QNN_THERMAL_AI", clean.npu_thermal_ai ? "1" : "0", 1);

    if (clean.dxvk_active) {
        setenv("DXVK_ASYNC", "1", 1);
        setenv("DXVK_STATE_CACHE", "1", 1);
        setenv("DXVK_CONFIG", "dxvk.numCompilerThreads=8;d3d11.invariantPosition=True", 1);
    } else {
        unsetenv("DXVK_ASYNC");
        unsetenv("DXVK_STATE_CACHE");
        unsetenv("DXVK_CONFIG");
    }

    return 0;
}

AF_API int af_icd_load_config_file(const char *path, af_driver_config_t *cfg) {
    if (!path || !cfg) return -1;
    FILE *fp = fopen(path, "r");
    if (!fp) return -2;

    char line[256];
    int applied = 0;
    while (fgets(line, sizeof(line), fp)) {
        char *p = line;
        while (*p == ' ' || *p == '\\t') p++;
        if (*p == '\\0' || *p == '\\n' || *p == '#') continue;

        char *eq = strchr(p, '=');
        if (!eq) continue;
        *eq = '\\0';
        char *val = eq + 1;
        size_t vl = strlen(val);
        while (vl > 0 && (val[vl - 1] == '\\n' || val[vl - 1] == '\\r' || val[vl - 1] == ' ' || val[vl - 1] == '\\t')) {
            val[--vl] = '\\0';
        }

        if (strcmp(p, "backend") == 0) {
            if (strcmp(val, "qualcomm") == 0) cfg->backend = AF_BACKEND_QUALCOMM_V800;
            else if (strcmp(val, "zink") == 0) cfg->backend = AF_BACKEND_HYBRID_ZINK;
            else cfg->backend = AF_BACKEND_TURNIP_A8XX;
            applied++;
        } else if (strcmp(p, "cooling") == 0) {
            if (strcmp(val, "tec") == 0) cfg->cooling = AF_COOLING_TEC;
            else if (strcmp(val, "fan") == 0 || strcmp(val, "air_fan") == 0) cfg->cooling = AF_COOLING_AIR_FAN;
            else cfg->cooling = AF_COOLING_PASSIVE;
            applied++;
        } else if (strcmp(p, "max_clk") == 0) {
            cfg->gpu_max_clk_mhz = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "min_clk") == 0) {
            cfg->gpu_min_clk_mhz = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "tdp") == 0) {
            cfg->tdp_limit_watts = strtof(val, NULL);
            applied++;
        } else if (strcmp(p, "physics_mask") == 0) {
            cfg->physics_cpu_mask = (uint32_t)strtoul(val, NULL, 0);
            applied++;
        } else if (strcmp(p, "physics_threads") == 0) {
            cfg->physics_threads = (uint8_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "npu") == 0) {
            uint8_t en = (uint8_t)(strcmp(val, "0") != 0);
            cfg->npu_upscaling = en;
            cfg->npu_frame_assist = en;
            cfg->npu_shader_prefetch = en;
            cfg->npu_audio_dsp = en;
            cfg->npu_thermal_ai = en;
            applied++;
        } else if (strcmp(p, "dxvk") == 0) {
            cfg->dxvk_active = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "cache_gb") == 0) {
            cfg->shader_cache_max_gb = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "zram_safe") == 0) {
            cfg->zram_safe_mode = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "render_res") == 0) {
            unsigned rw = 0, rh = 0;
            if (sscanf(val, "%ux%u", &rw, &rh) == 2) {
                cfg->render_width = rw;
                cfg->render_height = rh;
                applied++;
            }
        } else if (strcmp(p, "refresh_hz") == 0) {
            cfg->target_refresh_hz = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "hdr") == 0) {
            cfg->hdr_enabled = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "audio_ll") == 0) {
            cfg->audio_low_latency = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "hw_video") == 0) {
            cfg->hw_video_decode = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        }
    }

    fclose(fp);
    return applied;
}

/* ---- Active Vulkan Call Interception Wrappers ---- */
static int32_t af_wrapped_vkCreateDevice(void *physicalDevice,
                                         const void *pCreateInfo,
                                         const void *pAllocator,
                                         void **pDevice) {
    g_counters.create_device_calls++;

    /* Opt-in full 8-core Oryon affinity binding when device initializes */
    const char *auto_aff = getenv("AF_AUTO_AFFINITY");
    if (auto_aff && auto_aff[0] == '1') {
        af_sched_apply_affinity_mask(g_active_cfg.physics_cpu_mask);
    }

    if (af_log_enabled()) {
        fprintf(stderr,
                "[AdrenoForge] vkCreateDevice #%u app=%s backend=%s mask=0x%X cache=%uG\\n",
                (unsigned)g_counters.create_device_calls,
                g_counters.detected_app,
                g_counters.loaded_backend_so[0] ? g_counters.loaded_backend_so : "none",
                (unsigned)g_active_cfg.physics_cpu_mask,
                (unsigned)g_active_cfg.shader_cache_max_gb);
    }

    if (g_real_create_dev) {
        return g_real_create_dev(physicalDevice, pCreateInfo, pAllocator, pDevice);
    }
    return -3; /* VK_ERROR_INITIALIZATION_FAILED */
}

static int32_t af_wrapped_vkEnumerateDeviceExtensionProperties(void *physicalDevice,
                                                               const char *pLayerName,
                                                               uint32_t *pPropertyCount,
                                                               void *pProperties) {
    g_counters.enum_dev_ext_calls++;
    if (!g_real_enum_dev_ext) {
        return -3; /* VK_ERROR_INITIALIZATION_FAILED */
    }
    int32_t rc = g_real_enum_dev_ext(physicalDevice, pLayerName, pPropertyCount, pProperties);
    if (rc == 0 && pPropertyCount) {
        g_counters.last_dev_ext_count = *pPropertyCount;
    }
    return rc;
}

static void af_icd_ensure_init(void) {
    pthread_mutex_lock(&g_init_lock);
    if (g_initialized) {
        pthread_mutex_unlock(&g_init_lock);
        return;
    }
    g_initialized = 1;
    memset(&g_counters, 0, sizeof(g_counters));

    af_config_init_default(&g_active_cfg);

    /* 1. Live runtime hardware probe only when enabled (on-demand) */
    af_diag_report_t report;
    memset(&report, 0, sizeof(report));
    const char *dyn_probe = getenv("AF_DYNAMIC_PROBE");
    if (!dyn_probe || dyn_probe[0] != '0') {
        if (af_device_probe_runtime(&g_runtime_stats) == 0) {
            af_config_adapt_runtime(&g_active_cfg, &g_runtime_stats, &report);
        }
    }

    /* 2. Automatic emulator / process detection */
    char cmdline[256];
    const char *app_override = getenv("AF_FORCE_APP");
    const char *probe_name = NULL;
    if (app_override && app_override[0] != '\\0') {
        probe_name = app_override;
    } else if (af_read_self_cmdline(cmdline, sizeof(cmdline)) == 0) {
        probe_name = cmdline;
    }
    char matched_label[48];
    af_app_profile_t app = af_detect_app_profile(probe_name, matched_label, sizeof(matched_label));
    snprintf(g_counters.detected_app, sizeof(g_counters.detected_app), "%s", matched_label);
    af_config_apply_app_profile(&g_active_cfg, app, &report);

    /* 3. Load optional user config overrides (user settings always win) */
    const char *cfg_path = getenv("AF_CONFIG_PATH");
    if (cfg_path && cfg_path[0] != '\\0') {
        af_icd_load_config_file(cfg_path, &g_active_cfg);
    } else {
        af_icd_load_config_file("/data/local/tmp/adrenoforge.conf", &g_active_cfg);
    }

    /* 4. Optional real-time NSP folder scan to merge all game flags */
    const char *nsp_dir = getenv("AF_NSP_DIR");
    if (nsp_dir && nsp_dir[0] != '\\0') {
        af_nsp_info_t scanned[32];
        int count = af_nsp_scan_directory(nsp_dir, &g_active_cfg, scanned, 32);
        (void)count;
    }

    /* 5. Sanitize conflicts & export environment variables */
    af_icd_apply_profile_env(&g_active_cfg, &report);

    /* 6. Resolve directory containing this .so so AdrenoTools sideloaded Turnip is found */
    char self_dir[512];
    self_dir[0] = '\\0';
    Dl_info info;
    if (dladdr((void *)af_icd_ensure_init, &info) && info.dli_fname) {
        strncpy(self_dir, info.dli_fname, sizeof(self_dir) - 1);
        self_dir[sizeof(self_dir) - 1] = '\\0';
        char *slash = strrchr(self_dir, '/');
        if (slash) *slash = '\\0';
        else self_dir[0] = '\\0';
    }

    /* 7. Chain to the underlying real Vulkan ICD on Android if available */
    const char *override_so = getenv("AF_CHAIN_ICD_SO");
    const char *names[4];
    int n = 0;
    if (override_so && override_so[0] != '\\0') names[n++] = override_so;
    names[n++] = af_icd_active_backend_so(&g_active_cfg);
    names[n++] = "libvulkan_freedreno.so";
    names[n++] = "vulkan.ad0830.so";

    char full_path[640];
    for (int i = 0; i < n && !g_backend_handle; ++i) {
        if (self_dir[0] != '\\0' && names[i][0] != '/') {
            snprintf(full_path, sizeof(full_path), "%s/%s", self_dir, names[i]);
            g_backend_handle = dlopen(full_path, RTLD_NOW | RTLD_LOCAL);
            if (g_backend_handle) {
                snprintf(g_counters.loaded_backend_so, sizeof(g_counters.loaded_backend_so), "%s", names[i]);
            }
        }
        if (!g_backend_handle) {
            g_backend_handle = dlopen(names[i], RTLD_NOW | RTLD_LOCAL);
            if (g_backend_handle) {
                snprintf(g_counters.loaded_backend_so, sizeof(g_counters.loaded_backend_so), "%s", names[i]);
            }
        }
    }

    if (g_backend_handle) {
        g_counters.backend_loaded = 1;
        g_real_negotiate = (pfn_negotiate_t)dlsym(g_backend_handle, "vk_icdNegotiateLoaderICDInterfaceVersion");
        g_real_get_inst  = (pfn_get_inst_proc_t)dlsym(g_backend_handle, "vk_icdGetInstanceProcAddr");
        g_real_get_phys  = (pfn_get_phys_proc_t)dlsym(g_backend_handle, "vk_icdGetPhysicalDeviceProcAddr");
    }

    if (af_log_enabled()) {
        fprintf(stderr,
                "[AdrenoForge] lazy-init app=%s (%s) liveMem=%uMB temp=%.1fC backend=%s\\n",
                g_counters.detected_app,
                af_app_profile_name(app),
                (unsigned)g_runtime_stats.mem_available_mb,
                (double)g_runtime_stats.thermal_c_live,
                g_counters.backend_loaded ? g_counters.loaded_backend_so : "none");
    }
    pthread_mutex_unlock(&g_init_lock);
}

AF_API void af_icd_reinit(void) {
    pthread_mutex_lock(&g_init_lock);
    if (g_backend_handle) {
        dlclose(g_backend_handle);
        g_backend_handle = NULL;
    }
    g_real_negotiate = NULL;
    g_real_get_inst = NULL;
    g_real_get_phys = NULL;
    g_real_create_dev = NULL;
    g_real_enum_dev_ext = NULL;
    g_initialized = 0;
    pthread_mutex_unlock(&g_init_lock);
    af_icd_ensure_init();
}

/* Strictly lazy on-demand: do zero I/O or dlopen at library load time. */
__attribute__((destructor))
static void af_icd_on_unload(void) {
    pthread_mutex_lock(&g_init_lock);
    if (g_backend_handle) {
        dlclose(g_backend_handle);
        g_backend_handle = NULL;
    }
    g_initialized = 0;
    pthread_mutex_unlock(&g_init_lock);
}

AF_API int vk_icdNegotiateLoaderICDInterfaceVersion(uint32_t *pVersion) {
    af_icd_ensure_init();
    g_counters.negotiate_calls++;
    if (!pVersion) return -3; /* VK_ERROR_INITIALIZATION_FAILED */
    if (g_real_negotiate) {
        return g_real_negotiate(pVersion);
    }
    if (*pVersion > 5u) *pVersion = 5u;
    return 0; /* VK_SUCCESS */
}

AF_API void *vk_icdGetInstanceProcAddr(void *instance, const char *pName) {
    af_icd_ensure_init();
    g_counters.get_inst_proc_calls++;
    if (!pName) return NULL;

    /* Ensure recursive vkGetInstanceProcAddr calls stay routed through this wrapper */
    if (strcmp(pName, "vkGetInstanceProcAddr") == 0) {
        return (void *)vk_icdGetInstanceProcAddr;
    }
    if (!g_real_get_inst) return NULL;

    void *real_fn = g_real_get_inst(instance, pName);
    if (!real_fn) return NULL;

    if (strcmp(pName, "vkCreateDevice") == 0) {
        g_real_create_dev = (pfn_vk_create_device_t)real_fn;
        return (void *)af_wrapped_vkCreateDevice;
    }
    if (strcmp(pName, "vkEnumerateDeviceExtensionProperties") == 0) {
        g_real_enum_dev_ext = (pfn_vk_enum_dev_ext_t)real_fn;
        return (void *)af_wrapped_vkEnumerateDeviceExtensionProperties;
    }
    return real_fn;
}

AF_API void *vk_icdGetPhysicalDeviceProcAddr(void *instance, const char *pName) {
    af_icd_ensure_init();
    g_counters.get_phys_proc_calls++;
    if (g_real_get_phys) {
        return g_real_get_phys(instance, pName);
    }
    return NULL;
}
`,"../../native/tests/test_native.c":`#define _POSIX_C_SOURCE 200809L
#include "adreno830_driver.h"

#include <assert.h>
#include <dlfcn.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    /* 1. Verify exact SM8750 DevCheck Pro hardware capabilities (NO SVE!) */
    af_device_caps_t caps;
    af_device_get_caps(&caps);
    assert(strcmp(caps.soc_name, "SM8750") == 0);
    assert(caps.has_sve == 0);
    assert(strstr(caps.safe_isa, "armv8.7-a") != NULL);
    assert(strstr(caps.safe_isa, "sve") == NULL);
    assert(strcmp(caps.governor, "walt") == 0);
    assert(caps.prime_min_mhz == 1017 && caps.prime_max_mhz == 4473);
    assert(caps.perf_min_mhz == 384 && caps.perf_max_mhz == 3532);
    assert(caps.gl_max_texture_size == 16384);
    assert(caps.gl_compressed_fmts == 78);
    assert(caps.gl_extension_count == 125);
    assert(strcmp(caps.zram_algo, "lzo-rle") == 0);
    assert(strcmp(caps.storage_fs, "f2fs") == 0);
    assert(caps.display_w == 1440 && caps.display_h == 3120 && caps.display_max_hz == 120);
    assert(caps.audio_rate_hz == 48000 && caps.audio_buffer_frames == 144 && caps.audio_unprocessed == 0);
    assert(strcmp(caps.video_hw_decode, "AV1,VP9,HEVC,AVC") == 0);
    printf("[PASS] Verified SM8750 caps: ISA=%s (SVE=0) | Phoenix L=%uMHz M=%uMHz | gov=%s\\n",
           caps.safe_isa, caps.prime_max_mhz, caps.perf_max_mhz, caps.governor);

    /* 2. Default config uses all 8 Oryon cores (0xFF) + ZRAM-safe 4G cache + 1080x2340@120Hz */
    af_driver_config_t cfg;
    af_config_init_default(&cfg);
    assert(cfg.physics_target == AF_PHYSICS_CPU_ALL_CORES);
    assert(cfg.physics_cpu_mask == 0xFFu);
    assert(cfg.physics_threads == 8);
    assert(cfg.compiler_threads == 8);
    assert(cfg.gpu_render_isolation == 1);
    assert(cfg.shader_cache_max_gb == 4);
    assert(cfg.zram_safe_mode == 1);
    assert(cfg.render_width == 1080 && cfg.render_height == 2340);
    assert(cfg.target_refresh_hz == 120);

    af_sched_plan_t plan;
    af_sched_build_plan(&cfg, &plan);
    assert(plan.active_cpu_cores == 8);
    assert(plan.cores[0].min_mhz == 384 && plan.cores[0].max_ghz_mhz == 3532);
    assert(plan.cores[6].min_mhz == 1017 && plan.cores[6].max_ghz_mhz == 4473);
    assert(plan.cpu_share_pct + plan.gpu_share_pct + plan.npu_share_pct == 100);
    assert(plan.slices[0].gmem_mb == 4);
    assert(plan.slices[1].gmem_mb == 4);
    assert(plan.slices[2].gmem_mb == 4);

    /* 3. Conflict sanitizer fixes gmem+sysmem, nobin, IR3, TDP, ZRAM cache, LTPO snap, partial cores */
    cfg.tu_flags |= AF_TU_SYSMEM | AF_TU_NOBIN | AF_TU_FLUSHALL | AF_TU_NOUBWC | AF_TU_NOLRZ;
    cfg.ir3_debug |= AF_IR3_SPILLALL | AF_IR3_NOPREAMBLE;
    cfg.vk_extensions &= ~(AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL);
    cfg.vk_extensions |= AF_EXT_RAY_QUERY;
    cfg.fd_features &= ~(AF_FD_RAY_TRACING | AF_FD_ASTC_DECODE);
    cfg.cooling = AF_COOLING_PASSIVE;
    cfg.tdp_limit_watts = 13.5f;
    cfg.gpu_min_clk_mhz = 1050;
    cfg.gpu_max_clk_mhz = 1080;
    cfg.physics_target = AF_PHYSICS_GPU_LEGACY;
    cfg.physics_cpu_mask = 0xC0u;
    cfg.physics_threads = 2;
    cfg.shader_cache_max_gb = 12; /* Exceeds ZRAM-safe cap */
    cfg.target_refresh_hz = 77;   /* Snaps to 80 Hz LTPO step */

    af_diag_report_t report;
    int fixed = af_config_resolve_issues(&cfg, &report);
    assert(fixed >= 10);
    assert(!(cfg.tu_flags & AF_TU_SYSMEM));
    assert(!(cfg.tu_flags & AF_TU_NOBIN));
    assert(!(cfg.tu_flags & AF_TU_FLUSHALL));
    assert(cfg.ubwc_enabled == 1);
    assert(cfg.lrz_enabled == 1);
    assert(!(cfg.ir3_debug & AF_IR3_SPILLALL));
    assert((cfg.vk_extensions & AF_EXT_DESCRIPTOR_BUFFER) != 0);
    assert((cfg.fd_features & AF_FD_RAY_TRACING) != 0);
    assert((cfg.fd_features & AF_FD_ASTC_DECODE) != 0);
    assert(cfg.tdp_limit_watts <= 8.6f);
    assert(cfg.gpu_min_clk_mhz + 80 <= cfg.gpu_max_clk_mhz);
    assert(cfg.physics_cpu_mask == 0xFFu);
    assert(cfg.physics_threads == 8);
    assert(cfg.shader_cache_max_gb == 4);
    assert(cfg.target_refresh_hz == 80);
    printf("[PASS] Conflict resolver fixed %d issues: %s\\n", fixed, report.summary);

    /* 4. Binary PFS0 (.nsp) parser & unified Turnip profile */
    assert(af_nsp_detect_kind("0100F2C0115B6000") == AF_PKG_BASE);
    assert(af_nsp_detect_kind("0100F2C0115B6800") == AF_PKG_UPDATE);
    assert(af_nsp_detect_kind("0100F2C0115B7001") == AF_PKG_DLC);

    const char *totk_names[] = { "0100f2c0115b60000000000000000001.tik", "main.nca" };
    const uint64_t totk_sizes[] = { 704ull, 16000000000ull };
    uint8_t buf1[512];
    size_t len1 = af_nsp_build_synthetic_pfs0(totk_names, totk_sizes, 2, buf1, sizeof(buf1));
    assert(len1 > 32);

    af_nsp_info_t games[2];
    assert(af_nsp_parse_pfs0(buf1, len1, "Zelda.nsp", &games[0]) == 0);
    assert(games[0].valid_pfs0 == 1);
    assert(games[0].matched_db == 1);
    assert(games[0].nca_count == 1);
    assert(games[0].tik_count == 1);
    assert(games[0].needs_unaligned_store == 1);

    const char *sc_names[] = { "0100a3d008c5c0000000000000000001.tik", "scarlet.nca" };
    const uint64_t sc_sizes[] = { 704ull, 6800000000ull };
    uint8_t buf2[512];
    size_t len2 = af_nsp_build_synthetic_pfs0(sc_names, sc_sizes, 2, buf2, sizeof(buf2));
    assert(af_nsp_parse_pfs0(buf2, len2, "Scarlet.nsp", &games[1]) == 0);
    assert(games[1].needs_nolrzfc == 1);

    assert(af_nsp_apply_unified_profile(games, 2, &cfg) == 0);
    assert((cfg.tu_flags & AF_TU_UNALIGNED_STORE) != 0);
    assert((cfg.tu_flags & AF_TU_NOLRZFC) != 0);
    assert((cfg.fd_features & AF_FD_ASTC_DECODE) != 0);
    printf("[PASS] PFS0 NSP parser matched: %s + %s\\n", games[0].game_title, games[1].game_title);

    /* 5. Real shared library (.so) lazy on-demand Vulkan ICD shim & env exports */
    af_icd_counters_t pre_ctr;
    af_icd_get_counters(&pre_ctr);
    assert(pre_ctr.backend_loaded == 0 && pre_ctr.negotiate_calls == 0);

    uint32_t ver = 7;
    assert(vk_icdNegotiateLoaderICDInterfaceVersion(&ver) == 0);
    assert(ver == 5);
    assert(af_icd_apply_profile_env(&cfg, &report) == 0);
    assert(strcmp(getenv("AF_EXEC_MODE"), "on_demand") == 0);
    assert(strcmp(getenv("CPU_ALL_CORES_BALANCE"), "1") == 0);
    assert(strcmp(getenv("CPU_PHYSICS_AFFINITY"), "0xFF") == 0);
    assert(strcmp(getenv("OMP_NUM_THREADS"), "8") == 0);
    assert(strcmp(getenv("QNN_HTP_ENABLE"), "1") == 0);
    assert(strcmp(getenv("AF_CPU_HAS_SVE"), "0") == 0);
    assert(strstr(getenv("AF_CPU_ISA"), "sve") == NULL);
    assert(strcmp(getenv("AF_CPU_GOVERNOR"), "walt") == 0);
    assert(strcmp(getenv("AF_PRIME_MAX_MHZ"), "4473") == 0);
    assert(strcmp(getenv("AF_PERF_MAX_MHZ"), "3532") == 0);
    assert(strcmp(getenv("MESA_SHADER_CACHE_MAX_SIZE"), "4G") == 0);
    assert(strcmp(getenv("AF_ZRAM_ALGO"), "lzo-rle") == 0);
    assert(strcmp(getenv("AF_STORAGE_FS"), "f2fs") == 0);
    assert(strcmp(getenv("AAUDIO_SAMPLE_RATE"), "48000") == 0);
    assert(strcmp(getenv("AAUDIO_BUFFER_FRAMES"), "144") == 0);
    assert(strcmp(getenv("AF_AUDIO_UNPROCESSED"), "0") == 0);
    assert(strcmp(getenv("AF_VIDEO_HW_DECODE"), "AV1,VP9,HEVC,AVC") == 0);
    assert(strstr(getenv("AF_HDR_MODES"), "HDR10+") != NULL);
    assert(strstr(getenv("TU_DEBUG"), "unaligned_store") != NULL);
    assert(strstr(getenv("TU_DEBUG"), "nolrzfc") != NULL);
    assert(strcmp(af_icd_active_backend_so(&cfg), "libvulkan_freedreno.so") == 0);

    /* 6. Real config file loader & POSIX .nsp directory scanner */
    const char *tmp_cfg = "/tmp/af_test.conf";
    FILE *cf = fopen(tmp_cfg, "w");
    assert(cf != NULL);
    fprintf(cf,
            "backend=turnip\\ncooling=tec\\nmax_clk=1080\\ntdp=12.0\\n"
            "physics_mask=0xFF\\nphysics_threads=8\\nnpu=1\\n"
            "cache_gb=4\\nzram_safe=1\\nrender_res=1080x2340\\nrefresh_hz=120\\nhdr=1\\naudio_ll=1\\nhw_video=1\\n");
    fclose(cf);
    af_driver_config_t cfg_loaded;
    af_config_init_default(&cfg_loaded);
    assert(af_icd_load_config_file(tmp_cfg, &cfg_loaded) >= 12);
    assert(cfg_loaded.gpu_max_clk_mhz == 1080);
    assert(cfg_loaded.cooling == AF_COOLING_TEC);
    assert(cfg_loaded.render_width == 1080 && cfg_loaded.render_height == 2340);
    assert(cfg_loaded.target_refresh_hz == 120);
    remove(tmp_cfg);

    system("mkdir -p /tmp/af_nsp_test");
    FILE *nf = fopen("/tmp/af_nsp_test/zelda_totk.nsp", "wb");
    assert(nf != NULL);
    assert(fwrite(buf1, 1, len1, nf) == len1);
    fclose(nf);
    af_nsp_info_t scanned[8];
    int n_found = af_nsp_scan_directory("/tmp/af_nsp_test", &cfg_loaded, scanned, 8);
    assert(n_found == 1);
    assert(scanned[0].matched_db == 1);
    system("rm -rf /tmp/af_nsp_test");

    printf("[PASS] Config loader & POSIX NSP directory scanner verified (%d game)\\n", n_found);

    /* 7. Live runtime hardware probe & dynamic RAM/thermal adaptation */
    af_runtime_stats_t rt;
    assert(af_device_probe_runtime(&rt) == 0);
    assert(rt.probed_ok == 1 && rt.mem_total_mb > 0 && rt.cpu_online_count >= 1);

    af_driver_config_t dyn_cfg;
    af_config_init_default(&dyn_cfg);
    af_runtime_stats_t hot_low_ram = { 1, 12000, 1400, 8796, 1200, 8, 0, 4473, 3532, 48.5f, "walt" };
    af_diag_report_t dyn_rep;
    memset(&dyn_rep, 0, sizeof(dyn_rep));
    assert(af_config_adapt_runtime(&dyn_cfg, &hot_low_ram, &dyn_rep) == 0);
    assert(dyn_cfg.shader_cache_max_gb == 2);
    assert(dyn_cfg.gpu_max_clk_mhz == 820);
    printf("[PASS] Live probe ok (mem=%u/%uMB, cpus=%u) & dynamic RAM/thermal adapt verified\\n",
           rt.mem_available_mb, rt.mem_total_mb, rt.cpu_online_count);

    /* 8. Automatic process / emulator detection */
    char label[48];
    assert(af_detect_app_profile("org.eden.emulator", label, sizeof(label)) == AF_APP_SWITCH_EMU);
    assert(strcmp(label, "eden") == 0);
    assert(af_detect_app_profile("com.winlator.cmod", label, sizeof(label)) == AF_APP_WINLATOR_PC);
    assert(strcmp(label, "winlator") == 0);
    assert(af_detect_app_profile("org.ppsspp.ppsspp", label, sizeof(label)) == AF_APP_RETRO_GL_VK);
    assert(strcmp(label, "ppsspp") == 0);
    assert(af_detect_app_profile("com.example.unknown", label, sizeof(label)) == AF_APP_GENERIC);

    af_driver_config_t sw_cfg;
    af_config_init_default(&sw_cfg);
    af_config_apply_app_profile(&sw_cfg, AF_APP_SWITCH_EMU, NULL);
    assert((sw_cfg.tu_flags & AF_TU_UNALIGNED_STORE) != 0);
    assert(sw_cfg.target_refresh_hz == 60);
    assert(sw_cfg.dxvk_active == 0);
    printf("[PASS] Auto app profile detection verified (Eden / Winlator / PPSSPP)\\n");

    /* 9. Real dlopen Vulkan ICD chaining + active vkCreateDevice/extension interception */
    const char *stub_src = "/tmp/af_stub_icd.c";
    const char *stub_so  = "/tmp/af_stub_icd.so";
    FILE *sf = fopen(stub_src, "w");
    assert(sf != NULL);
    fprintf(sf,
            "#include <stdint.h>\\n"
            "#include <string.h>\\n"
            "static int32_t stub_create_dev(void *p, const void *ci, const void *a, void **d) {\\n"
            "  (void)p; (void)ci; (void)a; if (d) *d = (void*)0x1234; return 0;\\n"
            "}\\n"
            "static int32_t stub_enum_ext(void *p, const char *l, uint32_t *cnt, void *props) {\\n"
            "  (void)p; (void)l; (void)props; if (cnt) *cnt = 125; return 0;\\n"
            "}\\n"
            "int vk_icdNegotiateLoaderICDInterfaceVersion(uint32_t *v) { if (*v > 6) *v = 6; return 0; }\\n"
            "void *vk_icdGetInstanceProcAddr(void *inst, const char *name) {\\n"
            "  (void)inst;\\n"
            "  if (strcmp(name, \\"vkCreateDevice\\") == 0) return (void*)stub_create_dev;\\n"
            "  if (strcmp(name, \\"vkEnumerateDeviceExtensionProperties\\") == 0) return (void*)stub_enum_ext;\\n"
            "  return NULL;\\n"
            "}\\n"
            "void *vk_icdGetPhysicalDeviceProcAddr(void *i, const char *n) { (void)i; (void)n; return NULL; }\\n");
    fclose(sf);
    assert(system("gcc -shared -fPIC /tmp/af_stub_icd.c -o /tmp/af_stub_icd.so") == 0);

    setenv("AF_CHAIN_ICD_SO", stub_so, 1);
    setenv("AF_FORCE_APP", "org.eden.emulator", 1);
    af_icd_reinit();

    uint32_t neg_ver = 7;
    assert(vk_icdNegotiateLoaderICDInterfaceVersion(&neg_ver) == 0);
    assert(neg_ver == 6);

    typedef int32_t (*pfn_cd_t)(void *, const void *, const void *, void **);
    typedef int32_t (*pfn_ee_t)(void *, const char *, uint32_t *, void *);
    pfn_cd_t fn_cd = (pfn_cd_t)vk_icdGetInstanceProcAddr(NULL, "vkCreateDevice");
    pfn_ee_t fn_ee = (pfn_ee_t)vk_icdGetInstanceProcAddr(NULL, "vkEnumerateDeviceExtensionProperties");
    assert(fn_cd != NULL && fn_ee != NULL);
    assert(vk_icdGetInstanceProcAddr(NULL, "vkGetInstanceProcAddr") == (void *)vk_icdGetInstanceProcAddr);

    void *fake_dev = NULL;
    uint32_t ext_cnt = 0;
    assert(fn_cd(NULL, NULL, NULL, &fake_dev) == 0 && fake_dev == (void *)0x1234);
    assert(fn_ee(NULL, NULL, &ext_cnt, NULL) == 0 && ext_cnt == 125);

    af_icd_counters_t ctr;
    af_icd_get_counters(&ctr);
    assert(ctr.backend_loaded == 1);
    assert(ctr.create_device_calls == 1);
    assert(ctr.enum_dev_ext_calls == 1);
    assert(ctr.last_dev_ext_count == 125);
    assert(strcmp(ctr.detected_app, "eden") == 0);

    unsetenv("AF_CHAIN_ICD_SO");
    unsetenv("AF_FORCE_APP");
    remove(stub_src);
    remove(stub_so);

    printf("[PASS] Real dlopen ICD chain & vkCreateDevice/ext interception verified (app=%s, ext=%u)\\n",
           ctr.detected_app, ctr.last_dev_ext_count);
    printf("[PASS] ICD shim env ready: ISA=%s | MODE=%s | AUDIO=%sHz/%sf | CACHE=%s\\n",
           getenv("AF_CPU_ISA"), getenv("AF_DISPLAY_MODE"),
           getenv("AAUDIO_SAMPLE_RATE"), getenv("AAUDIO_BUFFER_FRAMES"),
           getenv("MESA_SHADER_CACHE_MAX_SIZE"));
    printf("[ALL NATIVE .SO TESTS PASSED]\\n");
    return 0;
}
`});async function vt(e){let t=await fetch(e);if(!t.ok)throw Error(`تعذرت قراءة ملفات الواجهة.`);return t.text()}async function yt(){let e={};for(let[t,n]of Object.entries(gt))e[t.replace(`../../android/`,``)]=n;for(let[t,n]of Object.entries(_t))e[t.replace(`../../`,``)]=n;let t=new URL(window.location.pathname,window.location.origin),n=await vt(t),r=[...n.matchAll(/(?:src|href)="\.?\/(assets\/[^"]+)"/g)].map(e=>e[1]);if(r.length===0)throw Error(`تصدير المشروع متاح في النسخة المبنية فقط (npm run build).`);let i=`app/src/main/assets/www/`;e[`${i}index.html`]=n.replace(/(src|href)="\/assets\//g,`$1="./assets/`);for(let n of r)e[i+n]=await vt(new URL(n,t));return e}var bt=[{id:`device`,label:`العتاد`},{id:`apps`,label:`المحاكيات`},{id:`api`,label:`البرمجية`},{id:`export`,label:`الحزم`}];ne.createRoot(document.getElementById(`root`)).render(w.jsx(function(){let[e,t]=h.useState(`device`),[n,r]=h.useState(it),[i,a]=h.useState(null),[o,s]=h.useState(null),[c,l]=h.useState([]),[u,d]=h.useState([]),[f,p]=h.useState(!1),[m,g]=h.useState(null),[_,v]=h.useState(null),[y,b]=h.useState(null),ee=h.useRef(null),te=h.useRef(null),ne=h.useRef(!1),x=h.useRef(!1),re=h.useRef(``),S=h.useCallback(e=>{ee.current!==null&&window.clearTimeout(ee.current),v(e),ee.current=window.setTimeout(()=>{v(null),ee.current=null},2600)},[]);h.useEffect(()=>()=>{ee.current!==null&&window.clearTimeout(ee.current),te.current?.abort()},[]);let ie=h.useCallback(async e=>{te.current?.abort();let t=new AbortController;te.current=t,p(!0),g(null);try{let n=await fe(`POST`,`/api/plan`,e,t.signal),r=n.data;if(!n.ok||!r.ok)throw Error(r.error||`تعذر تشغيل أداة adrenoforge_cli`);a(r),re.current=JSON.stringify(e)}catch(e){e.name!==`AbortError`&&g(e.message)}finally{te.current===t&&p(!1)}},[]),ae=h.useCallback(async()=>{try{let e=await fe(`GET`,`/api/probe`);e.ok&&(s(e.data),ne.current=!0)}catch{}},[]),oe=h.useCallback(async()=>{try{let e=await fe(`GET`,`/api/artifacts`);e.ok&&(l(e.data.items??[]),x.current=!0)}catch{}},[]);h.useEffect(()=>{let e=C();if(e)try{b(e.getDeviceSpecsJson())}catch{b(null)}},[]),h.useEffect(()=>{let e=()=>{let e=C();if(e)for(let n=e.takePendingNsp();n;n=e.takePendingNsp())try{let e=JSON.parse(n),r=E(le(e.headerBase64).buffer,e.name,e.size);d(e=>[...e.filter(e=>e.id!==r.id),r]),t(`apps`)}catch{S(`تعذرت قراءة ترويسة ملف NSP.`)}};return e(),window.addEventListener(`adreno-nsp`,e),()=>window.removeEventListener(`adreno-nsp`,e)},[S]),h.useEffect(()=>{e===`device`&&!ne.current&&ae(),e===`export`&&!x.current&&oe()},[e,ae,oe]),h.useEffect(()=>{if(e!==`device`&&e!==`apps`||JSON.stringify(n)===re.current)return;let t=window.setTimeout(()=>{ie(n)},150);return()=>window.clearTimeout(t)},[e,n,ie]);let se=h.useCallback(e=>{r(t=>({...t,...e}))},[]),ce=async()=>{let e;try{e=await yt()}catch(e){S(e.message);return}let t=pt(ht({...be,gpuMaxClkMhz:n.max_clk,gpuMinClkMhz:n.min_clk,tdpLimitWatts:n.tdp,coolingMode:n.cooling===`tec`?`tec_peltier`:n.cooling===`fan`?`air_fan`:`passive`},u,e).map(e=>({name:e.filename,content:e.content})));S(at(`AdrenoForge8E-APK-Project.zip`,t)?`تم حفظ مشروع Android في AdrenoForge8E-APK-Project.zip.`:`تعذر حفظ حزمة المشروع.`)};return w.jsxs(`div`,{dir:`rtl`,className:`min-h-screen bg-[#090D14] text-[#E6EDF3] font-sans`,children:[w.jsx(`header`,{className:`sticky top-0 z-30 border-b border-white/10 bg-[#090D14]/90 backdrop-blur-md`,children:w.jsxs(`div`,{className:`max-w-6xl mx-auto px-4 sm:px-5 py-3 sm:py-0 sm:h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2.5 sm:gap-8`,children:[w.jsx(`button`,{type:`button`,onClick:()=>t(`device`),className:`order-1 text-base sm:text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer`,dir:`ltr`,children:`AdrenoForge 8E`}),w.jsx(`nav`,{className:`order-3 sm:order-2 w-full sm:w-auto flex items-center justify-between sm:justify-center gap-4 sm:gap-6 text-sm font-medium border-t border-white/5 pt-2 sm:border-t-0 sm:pt-0`,children:bt.map(n=>{let r=e===n.id;return w.jsx(`button`,{type:`button`,onClick:()=>t(n.id),className:`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${r?`border-[#3B82F6] text-[#F8FAFC]`:`border-transparent text-[#94A3B8] hover:text-[#E6EDF3]`}`,children:n.label},n.id)})}),w.jsx(`button`,{type:`button`,onClick:ce,className:`order-2 sm:order-3 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-medium rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer`,children:`تصدير المشروع`})]})}),w.jsxs(`main`,{className:`max-w-6xl mx-auto px-5 py-8 space-y-6`,children:[m&&w.jsx(`div`,{className:`rounded-xl border border-[#DC2626]/40 bg-[#450A0A]/40 px-4 py-3 text-xs text-[#FCA5A5]`,children:m}),e===`device`&&w.jsx(rt,{config:n,onChange:se,plan:i,probe:o,loading:f,onRefreshProbe:()=>{ae(),ie(n)},nativeSpecs:y}),e===`apps`&&w.jsx(nt,{config:n,onChange:se,plan:i,nspGames:u,onNspGamesChange:d}),e===`api`&&w.jsx(me,{config:n}),e===`export`&&w.jsx(ot,{config:n,plan:i,artifacts:c,nspGames:u,onExportApk:ce,onToast:S})]}),w.jsxs(`footer`,{className:`max-w-6xl mx-auto px-5 py-8 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]`,children:[w.jsx(`span`,{children:`AdrenoForge 8E · SM8750 (ARMv8.7-A) · Adreno (TM) 830`}),w.jsx(`span`,{dir:`ltr`,children:`GitHub Actions: .github/workflows/build-native-so.yml`})]}),_&&w.jsx(`div`,{className:`fixed bottom-5 left-5 z-40 rounded-lg border border-white/15 bg-[#161F2E] px-4 py-2.5 text-xs text-[#F1F5F9] shadow-lg`,children:_})]})},{}));