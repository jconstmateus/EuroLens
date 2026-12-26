import "flag-icons/css/flag-icons.min.css"
import { currencyInfo } from "../currencyInfo"
import "./CurrencyFlag.css"

// Round flag of the country of a currency. Use it like this: <CurrencyFlag code="USD" />
function CurrencyFlag({ code }: { code: string }) {

    // Which country this currency belongs to (for example USD -> "us")
    const country = currencyInfo[code]?.country;

    // fi = flag, fi-us = the US flag, fis = square version (made round in CurrencyFlag.css)
    return <span className={`fi fi-${country} fis currency-flag`}></span>;
}

export default CurrencyFlag;
