import { HeadDetails } from "./head-details";
import { Location } from "./location";
import { array } from "../util";

export class Page
{
    constructor(headDetails, bodyElement, htmlElement = null) {
        this.headDetails = headDetails;
        this.bodyElement = bodyElement;
        this.htmlElement = htmlElement;
    }

    static fromHTMLString(html) {
        const element = document.createElement('html');
        element.innerHTML = html;
        copyHtmlTagAttributes(html, element);
        return this.fromHTMLElement(element);
    }

    static fromHTMLElement(htmlElement) {
        const headElement = htmlElement.querySelector('head');
        const bodyElement = htmlElement.querySelector('body') || document.createElement('body');
        const headDetails = HeadDetails.fromHeadElement(headElement);
        return new this(headDetails, bodyElement, htmlElement);
    }

    getHtmlAttribute(name) {
        return this.htmlElement ? this.htmlElement.getAttribute(name) : null;
    }

    getRootLocation() {
        const root = this.getSetting('root', '/');
        return new Location(root);
    }

    getElementForAnchor(anchor) {
        try {
            return this.bodyElement.querySelector(`[id='${anchor}'], a[name='${anchor}']`);
        }
        catch (e) {
            return null;
        }
    }

    getPermanentElements() {
        return array(this.bodyElement.querySelectorAll('[id][data-turbo-permanent]'));
    }

    getPermanentElementById(id) {
        return this.bodyElement.querySelector(`#${id}[data-turbo-permanent]`);
    }

    getPermanentElementsPresentInPage(page) {
        return this.getPermanentElements().filter(({ id }) => page.getPermanentElementById(id));
    }

    findFirstAutofocusableElement() {
        return this.bodyElement.querySelector('[autofocus]');
    }

    isNativeError() {
        return this.getSetting('visit-control', false) != false;
    }

    isEnabled() {
        return this.getSetting('visit-control') != 'disable';
    }

    isVisitable() {
        return this.isEnabled() && this.getSetting('visit-control') != 'reload';
    }

    isViewTransitionEnabled() {
        return this.getSetting('view-transition') === 'same-origin';
    }

    getSetting(name, defaultValue) {
        const value = this.headDetails.getMetaValue(`turbo-${name}`);
        return value == null ? defaultValue : value;
    }
}

// Setting innerHTML drops the attributes of the response's own html tag, so they are read from its source
function copyHtmlTagAttributes(html, element) {
    const match = html.match(/<html\b(?:[^>"']|"[^"]*"|'[^']*')*>/i);
    if (!match) {
        return;
    }

    const parsedElement = new DOMParser().parseFromString(match[0], 'text/html').documentElement;
    for (const { name, value } of array(parsedElement.attributes)) {
        element.setAttribute(name, value);
    }
}