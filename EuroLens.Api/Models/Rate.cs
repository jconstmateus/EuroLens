// The rate of one currency on one date: 1 euro = Value units of the currency
public record Rate(DateOnly Date, string Code, decimal Value);
