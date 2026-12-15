const { submitQuery, sql, sqlValueOrNull } = require("~root/lib/database");

// phoneNumber and password keep their current value when they are not given
const updateUserDetails = ({
  userId,
  firstName,
  lastName,
  phoneNumber,
  password
}) => submitQuery`
    UPDATE users
    SET 
      first_name = ${firstName},
      last_name = ${lastName},
      phone_number = ${
        phoneNumber === undefined
          ? sql`phone_number`
          : sqlValueOrNull(phoneNumber || null)
      },
      password = ${
        password === undefined
          ? sql`password`
          : sql`SHA2(CONCAT(${password}, ${process.env.PASSWORD_SALT}), 224)`
      }
    WHERE user_id = ${userId};
`;

module.exports = updateUserDetails;
