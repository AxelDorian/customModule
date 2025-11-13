/**
 * EOD Component Constants
 * Configuration for E-Books on Demand integration
 */

/** Enable debug logging for EOD component */
export const EOD_DEBUG = false;

/** Base URL for books2ebooks order form */
export const EOD_BASE_URL = 'https://www.books2ebooks.eu/odm/orderformular.do';

/** Formular ID for the order form */
export const FORMULAR_ID = '241';

/** Marker value in lds39 field indicating EOD availability */
export const EOD_MARKER = 'xeod';

/** PNX display field containing EOD marker */
export const FIELD_LDS39 = 'lds39';

/** PNX control field containing system number */
export const FIELD_SOURCERECORDID = 'sourcerecordid';
